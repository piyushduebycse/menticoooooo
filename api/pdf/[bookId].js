import { GetObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import fs from 'fs';
import path from 'path';
import { verifyAuthUser } from '../_lib/server-auth.js';
import { getR2Client, resolveBook } from '../_lib/r2-client.js';

// In-memory cache for R2 object metadata (file size)
// Avoids redundant HeadObjectCommand round-trips to Cloudflare R2 on every byte-range chunk
const R2_METADATA_CACHE = new Map();
const R2_METADATA_TTL_MS = 60 * 60 * 1000; // 1 hour

export function clearMetadataCache() {
  R2_METADATA_CACHE.clear();
}

/** Paid Course delivery with range support for reliable complete-file downloads. */
export async function handlePdfStream(req, res, { authVerifier = verifyAuthUser, resolvePublication = resolveBook, storageClient = getR2Client } = {}) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Referrer-Policy', 'no-referrer');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  // 2. Validate HTTP method
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, OPTIONS');
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use GET or HEAD.' });
  }

  // 3. Authenticate user and verify purchase
  const authUser = await authVerifier(req, res);
  if (!authUser) {
    // authVerifier already sent 401 response
    return;
  }

  if (!authUser.hasPurchased) {
    return res.status(403).json({
      success: false,
      error: 'Access Denied: A verified purchase is required to view this publication.',
      code: 'entitlement/purchase-required',
    });
  }

  // 4. Resolve Book via Server-side Allowlist
  const rawBookId = req.query?.bookId || req.url.split('?')[0].split('/').pop();
  const book = resolvePublication(rawBookId);

  if (!book) {
    return res.status(404).json({
      success: false,
      error: `Publication '${rawBookId}' was not found.`,
      code: 'catalog/not-found',
    });
  }

  const params = new URL(req.url || '/', 'https://mentico.co.in').searchParams;
  const wantsDownload = req.query?.download === '1' || params.get('download') === '1';
  const wantsLink = wantsDownload && req.method === 'GET' && (req.query?.link === '1' || params.get('link') === '1');
  const contentDisposition = `${wantsDownload ? 'attachment' : 'inline'}; filename="Mentico-Social-Freedom.pdf"`;
  if (!wantsLink) res.setHeader('Content-Disposition', contentDisposition);
  const rangeHeader = req.headers.range || req.headers.Range;

  // 5. Cloudflare R2 Delivery (Primary Production Pipeline)
  let activeClient = storageClient();

  if (activeClient) {
    try {
      async function sendR2WithRetry(command) {
        try {
          return await activeClient.send(command);
        } catch (err) {
          if ((err.name === 'AccessDenied' || err['$metadata']?.httpStatusCode === 403) && !activeClient.isEu) {
            const euClient = storageClient({ forceEu: true });
            if (euClient) {
              activeClient = euClient;
              return await euClient.send(command);
            }
          }
          throw err;
        }
      }

      function pipeBodyToResponse(body, targetRes) {
        if (!body) return targetRes.end();
        if (typeof body.pipe === 'function') {
          body.pipe(targetRes);
          targetRes.on('close', () => {
            if (typeof body.destroy === 'function') {
              try { body.destroy(); } catch {}
            }
          });
        } else if (typeof body.transformToByteArray === 'function') {
          body.transformToByteArray().then((bytes) => {
            targetRes.end(Buffer.from(bytes));
          }).catch(() => targetRes.end());
        } else {
          targetRes.end();
        }
      }

      const cacheKey = `${book.r2Bucket}/${book.r2Key}`;
      let totalSize;
      const cached = R2_METADATA_CACHE.get(cacheKey);

      // Verify the object and endpoint before handing a download to the browser.
      if (!wantsLink && cached && Date.now() < cached.expiresAt) {
        totalSize = cached.totalSize;
      } else {
        // Fetch object metadata from Cloudflare R2
        const headCmd = new HeadObjectCommand({
          Bucket: book.r2Bucket,
          Key: book.r2Key,
        });

        const headResult = await sendR2WithRetry(headCmd);
        totalSize = Number(headResult.ContentLength);
        if (totalSize && totalSize > 0) {
          R2_METADATA_CACHE.set(cacheKey, { totalSize, expiresAt: Date.now() + R2_METADATA_TTL_MS });
        }
      }

      if (wantsLink) {
        if (!Number.isSafeInteger(totalSize) || totalSize < 1) throw new Error('Invalid course size');
        const url = await getSignedUrl(activeClient, new GetObjectCommand({
          Bucket: book.r2Bucket,
          Key: book.r2Key,
          ResponseContentDisposition: contentDisposition,
          ResponseContentType: 'application/pdf',
        }), { expiresIn: 300 });
        return res.status(200).json({ url });
      }

      // Handle HEAD request
      if (req.method === 'HEAD') {
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Length', totalSize);
        res.setHeader('Cache-Control', 'private, no-store, max-age=0');
        res.setHeader('Content-Disposition', contentDisposition);
        return res.status(200).end();
      }

      // Handle Range Request (HTTP 206 Partial Content)
      if (rangeHeader) {
        const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
        if (!match) {
          res.setHeader('Content-Range', `bytes */${totalSize}`);
          return res.status(416).json({ success: false, error: 'Malformed Range header' });
        }

        let start = match[1] ? parseInt(match[1], 10) : 0;
        let end = match[2] ? parseInt(match[2], 10) : totalSize - 1;

        if (isNaN(start) || start < 0 || start >= totalSize || end < start) {
          res.setHeader('Content-Range', `bytes */${totalSize}`);
          return res.status(416).json({ success: false, error: 'Requested range not satisfiable' });
        }

        end = Math.min(end, totalSize - 1);
        const chunkSize = end - start + 1;

        const getCmd = new GetObjectCommand({
          Bucket: book.r2Bucket,
          Key: book.r2Key,
          Range: `bytes=${start}-${end}`,
        });

        const r2Response = await sendR2WithRetry(getCmd);

        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Content-Length', chunkSize);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Cache-Control', 'private, no-store, max-age=0');
        res.setHeader('Content-Disposition', contentDisposition);

        // Stream range data directly to response
        pipeBodyToResponse(r2Response.Body, res);
        return;
      }

      // Handle Full Document Request (HTTP 200 OK)
      const getCmd = new GetObjectCommand({
        Bucket: book.r2Bucket,
        Key: book.r2Key,
      });

      const r2Response = await sendR2WithRetry(getCmd);

      res.status(200);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Length', totalSize);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Cache-Control', 'private, no-store, max-age=0');
      res.setHeader('Content-Disposition', contentDisposition);

      pipeBodyToResponse(r2Response.Body, res);
      return;
    } catch (r2Err) {
      console.error('[R2 Storage Error]', r2Err.name, r2Err.$metadata?.httpStatusCode);
      if (wantsLink) {
        return res.status(503).json({ success: false, error: 'We could not reach the Course file. Please try again or contact support with your payment ID. You do not need to pay again.' });
      }
      if (r2Err.name === 'NoSuchKey' || r2Err.$metadata?.httpStatusCode === 404) {
        return res.status(404).json({ success: false, error: 'The Course file was not found.' });
      }
      return res.status(500).json({ success: false, error: 'Failed to stream document from Cloudflare R2.' });
    }
  }

  if (process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production') {
    return res.status(503).json({ success: false, error: 'Private document storage is unavailable.' });
  }

  // 6. Local Development Fallback (when R2 environment variables are not yet configured)
  const localCandidates = [
    path.resolve(process.cwd(), book.localFallback),
    path.resolve(process.cwd(), book.privateFallback),
  ];

  let resolvedLocalPath = null;
  for (const candidate of localCandidates) {
    if (fs.existsSync(candidate)) {
      resolvedLocalPath = candidate;
      break;
    }
  }

  if (!resolvedLocalPath) {
    return res.status(500).json({
      success: false,
      error: 'Cloudflare R2 credentials (R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_ENDPOINT) are not configured, and local Course fallback was not found.',
    });
  }

  try {
    const stat = fs.statSync(resolvedLocalPath);
    const totalSize = stat.size;

    if (req.method === 'HEAD') {
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', totalSize);
      res.setHeader('Cache-Control', 'private, no-store, max-age=0');
      return res.status(200).end();
    }

    if (rangeHeader) {
      const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
      if (!match) {
        res.setHeader('Content-Range', `bytes */${totalSize}`);
        return res.status(416).json({ success: false, error: 'Malformed Range header' });
      }

      let start = match[1] ? parseInt(match[1], 10) : 0;
      let end = match[2] ? parseInt(match[2], 10) : totalSize - 1;

      if (isNaN(start) || start < 0 || start >= totalSize || end < start) {
        res.setHeader('Content-Range', `bytes */${totalSize}`);
        return res.status(416).json({ success: false, error: 'Requested range not satisfiable' });
      }

      end = Math.min(end, totalSize - 1);
      const chunkSize = end - start + 1;

      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Length', chunkSize);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Cache-Control', 'private, no-store, max-age=0');

      const stream = fs.createReadStream(resolvedLocalPath, { start, end });
      stream.pipe(res);

      res.on('close', () => {
        stream.destroy();
      });

      return;
    }

    res.status(200);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Length', totalSize);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');

    const stream = fs.createReadStream(resolvedLocalPath);
    stream.pipe(res);

    res.on('close', () => {
      stream.destroy();
    });
  } catch (fsErr) {
    console.error('[Local Course Stream Error]:', fsErr);
    return res.status(500).json({ success: false, error: 'Failed to stream local Course file.' });
  }
}

export default async function handler(req, res) {
  return handlePdfStream(req, res);
}
