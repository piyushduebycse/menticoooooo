import test from 'node:test';
import assert from 'node:assert/strict';
import { HeadObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { downloadPublication } from '../../src/services/downloadPublication.js';
import { handlePdfStream } from '../pdf/[bookId].js';

function downloadRequest({ authVerifier, storageClient }) {
  return async (url, options) => {
    assert.equal(url, '/api/pdf/social-freedom?download=1&link=1');
    assert.equal(options.headers.Authorization, 'Bearer dummy-pass');
    const res = {
      headers: new Headers(),
      setHeader(name, value) { this.headers.set(name, value); },
      status(code) { this.code = code; return this; },
      json(body) { this.body = body; },
    };
    await handlePdfStream({ url, method: 'GET', headers: options.headers }, res, { authVerifier, storageClient });
    assert.match(res.headers.get('Cache-Control'), /private, no-store/);
    return Response.json(res.body, { status: res.code, headers: res.headers });
  };
}

test('a paid 211 MB course uses one verification and a five-minute private attachment link', async t => {
  const client = new S3Client({
    region: 'auto', endpoint: 'https://example.r2.cloudflarestorage.com', forcePathStyle: true,
    credentials: { accessKeyId: 'test-key', secretAccessKey: 'test-secret' },
  });
  t.after(() => client.destroy());
  let checks = 0;
  let reads = 0;
  client.send = async command => {
    reads++;
    assert.ok(command instanceof HeadObjectCommand);
    assert.equal(command.input.Key, 'Mentico Super Course _001.pdf');
    return { ContentLength: 211698567 };
  };
  const fetcher = downloadRequest({
    authVerifier: async () => { checks++; return { hasPurchased: true }; },
    storageClient: () => client,
  });
  const url = new URL(await downloadPublication({ accessToken: 'dummy-pass', fetcher }));
  assert.equal(checks, 1);
  assert.equal(reads, 1);
  assert.match(decodeURIComponent(url.pathname), /\/Mentico Super Course _001\.pdf$/);
  assert.equal(url.searchParams.get('X-Amz-Expires'), '300');
  assert.ok(url.searchParams.has('X-Amz-Signature'));
  assert.equal(url.searchParams.get('response-content-disposition'), 'attachment; filename="Mentico-Social-Freedom.pdf"');
  assert.equal(url.searchParams.get('response-content-type'), 'application/pdf');
  assert.doesNotMatch(url.href, /dummy-pass|test-secret/);
});

test('missing, invalid and unpaid passes cannot request a signed link', async () => {
  await assert.rejects(downloadPublication({ accessToken: '', fetcher: () => assert.fail() }), /confirmation email/);
  for (const authVerifier of [undefined, async () => ({ hasPurchased: false })]) {
    const fetcher = downloadRequest({ authVerifier, storageClient: () => assert.fail('must not access storage') });
    await assert.rejects(downloadPublication({ accessToken: 'dummy-pass', fetcher }), /purchase|pass/i);
  }
});

test('a storage denial does not issue a link or ask the buyer to pay again', async () => {
  const fetcher = downloadRequest({
    authVerifier: async () => ({ hasPurchased: true }),
    storageClient: () => ({ isEu: true, async send() {
      throw Object.assign(new Error('private details'), { name: 'AccessDenied', $metadata: { httpStatusCode: 403 } });
    } }),
  });
  await assert.rejects(downloadPublication({ accessToken: 'dummy-pass', fetcher }), /do not need to pay again/);
});

test('download refuses unexpected destinations and handles a local development PDF', async () => {
  for (const url of [null, 'javascript:alert(1)', 'https://untrusted.example/file', 'http://example.r2.cloudflarestorage.com/file']) {
    await assert.rejects(downloadPublication({ accessToken: 'dummy', fetcher: async () => Response.json({ url }) }), /retry/);
  }
  const file = await downloadPublication({ accessToken: 'dummy', fetcher: async () =>
    new Response('%PDF-1.7', { headers: { 'Content-Type': 'application/pdf' } }) });
  assert.equal(await file.text(), '%PDF-1.7');
});

test('download preparation can be aborted', async () => {
  const signal = AbortSignal.abort();
  await assert.rejects(downloadPublication({ accessToken: 'dummy', signal, fetcher: async (_url, options) => {
    options.signal.throwIfAborted();
  } }), { name: 'AbortError' });
});
