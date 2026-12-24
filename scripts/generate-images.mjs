import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

// These keys are the image references used by the app. Never publish an
// unreferenced source (e.g. design drafts) merely because it was scanned.
const live = new Map([
  'familiar_thinking_man',
  'reader-chat-1', 'reader-chat-2', 'reader-chat-3',
  'social-freedom-benefits', 'start-social-freedom',
  'bonus-guide-1', 'bonus-guide-2', 'book_isolated',
  'who_students_custom', 'who_professionals_custom',
  'who_introverts_custom', 'who_afresh_custom',
].map(name => ['public/images/' + name + '.jpg', name]));
live.set('public/images/hero-conversation.webp', 'hero-conversation');
live.set('public/mentico-badge-logo.png', 'mentico-badge-logo');

const skipDirs = new Set([
  'node_modules', 'dist', 'dist-ssr', 'build', 'coverage', 'vendor',
  'third_party', 'third-party', 'private', 'optimized-images',
]);
const html = await readFile('index.html', 'utf8');
const excluded = new Set([...html.matchAll(/<(?:meta|link)\b[^>]*>/gi)]
  .map(([tag]) => tag)
  .filter(tag => /(?:og:image|twitter:image|rel=["'][^"']*icon)/i.test(tag))
  .map(tag => tag.match(/(?:content|href)=["']\/([^"'?#]+)/i)?.[1]));

async function* originals(dir = '.') {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const file = path.posix.join(dir, entry.name);
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) yield* originals(file);
    } else if (entry.isFile() && /\.(?:jpe?g|png|webp)$/i.test(entry.name) &&
      (entry.name.toLowerCase().endsWith('.webp') ? live.has(file) : true)) {
      yield file;
    }
  }
}

const sha = buffer => createHash('sha256').update(buffer).digest('hex');
const bytes = n => n.toLocaleString('en-US');
const percent = (before, after) => ((1 - after / before) * 100).toFixed(1) + '%';
const photos = {};
const rows = [];
const skipped = [];
const cache = new Map();
const written = new Map();
const unique = new Map();
let appOriginal = 0;
let appSelected = 0;
let sources = 0;
let selected = 0;
let converted = 0;
let fullBytes = 0;
let chosenBytes = 0;

function widthsFor(name, width) {
  const widths = [480, 768, 1024, 1440, width];
  // Match smaller slots too, including high-density phones and carousel cards.
  if (name === 'hero-conversation') widths.push(800, 832, 1152);
  if (name?.startsWith('reader-chat-')) widths.push(360, 720);
  if (name?.startsWith('bonus-guide-')) widths.push(1080);
  if (name === 'social-freedom-benefits') widths.push(800);
  if (name === 'start-social-freedom') widths.push(560);
  if (name?.startsWith('who_')) widths.push(160, 240, 320);
  if (name === 'book_isolated') widths.push(180);
  if (name === 'familiar_thinking_man') widths.push(640);
  return [...new Set(widths.filter(w => w <= width))].sort((a, b) => a - b);
}

async function encode(input, size, width, height, lossless, hasAlpha) {
  // Round from the original dimensions before libjpeg's shrink-on-load step.
  const pipeline = sharp(input).rotate().resize({
    width: size, height: Math.round(size * height / width), fit: 'fill', withoutEnlargement: true,
  });
  const buffer = await pipeline.clone().webp({ quality: 82, effort: 6, lossless }).toBuffer();
  const { data, info } = await sharp(buffer).raw().toBuffer({ resolveWithObject: true });
  if (buffer.toString('ascii', 8, 12) !== 'WEBP' || info.width !== size ||
      info.height !== Math.round(size * height / width)) {
    throw new Error('WebP validation failed for width ' + size);
  }
  if (hasAlpha) {
    const alpha = await pipeline.ensureAlpha().extractChannel('alpha').raw().toBuffer();
    for (let i = 0; i < alpha.length; i++) {
      const actual = info.channels === 4 ? data[i * 4 + 3] : 255;
      if (actual !== alpha[i]) throw new Error('Transparency changed at width ' + size);
    }
  }
  return { buffer, hash: sha(buffer).slice(0, 12) };
}

for await (const file of originals()) {
  const base = path.posix.basename(file);
  if (excluded.has(file.replace(/^public\//, '')) || /^(?:favicon|apple-touch-icon|og-image|social-share)/i.test(base)) {
    skipped.push(file);
    continue;
  }
  const input = await readFile(file);
  const meta = await sharp(input).metadata();
  if (!['jpeg', 'png', 'webp'].includes(meta.format) || meta.pages > 1 ||
      (meta.format === 'png' && input.includes(Buffer.from('acTL')))) {
    skipped.push(file);
    continue;
  }

  const { width, height } = meta.autoOrient;
  const name = live.get(file);
  const lossless = meta.hasAlpha || /logo|badge|diagram/i.test(base);
  const variants = [];
  const digest = sha(input);
  let full;
  for (const size of widthsFor(name, width)) {
    const key = [digest, size, lossless].join('/');
    if (!cache.has(key)) cache.set(key, await encode(input, size, width, height, lossless, meta.hasAlpha));
    const { buffer, hash } = cache.get(key);
    const useful = buffer.length <= input.length * 0.90;
    let output;
    if (name && useful) {
      output = 'public/assets/photos/' + name + '-' + size + '.' + hash + '.webp';
      variants.push([size, hash]);
    } else {
      // Keep converted source art and rejected comparisons out of the public site.
      output = 'optimized-images/' + file + '/' + size + '.webp';
    }
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, buffer);
    written.set(output, buffer.length);
    if (size === width) full = { bytes: buffer.length, useful, output };
  }
  if (name) photos[name] = { src: file.slice('public'.length), width, height, variants };
  const chosen = full.useful ? full.bytes : input.length;
  unique.set(digest, [input.length, chosen]);
  if (name) {
    appOriginal += input.length;
    appSelected += chosen;
  }
  sources += input.length;
  fullBytes += full.bytes;
  chosenBytes += chosen;
  converted++;
  if (full.useful) selected++;
  rows.push('| ' + [
    '[' + file + '](' + encodeURI(file) + ')', bytes(input.length),
    '[' + bytes(full.bytes) + '](' + encodeURI(full.output) + ')',
    percent(input.length, full.bytes), bytes(input.length - chosen),
    lossless ? 'Lossless' : '82', full.useful ? (name ? 'App asset' : 'Offline asset') : 'Keep original',
  ].join(' | ') + ' |');
}
for (const name of live.values()) {
  if (!photos[name]) throw new Error('Missing or excluded app image: ' + name);
}

await writeFile('src/photos.js', '// Generated by npm run optimize-images. Each variant is [width, WebP hash].\nexport default {\n' +
  Object.entries(photos).map(([name, data]) => '  ' + JSON.stringify(name) + ': ' + JSON.stringify(data) + ',').join('\n') + '\n};\n');

const total = [...written.values()].reduce((a, b) => a + b, 0);
const published = [...written].filter(([file]) => file.startsWith('public/'));
const uniqueSizes = [0, 1].map(index => [...unique.values()].reduce((sum, pair) => sum + pair[index], 0));
const summary = [
  '# WebP batch results',
  '',
  'Sharp encoded ' + converted + ' source paths into ' + written.size + ' WebP files, including ' +
    (written.size - converted) + ' smaller variants. ' + selected + ' full-size versions saved at least 10%.',
  '',
  '| Full-resolution comparison | Bytes |',
  '|---|---:|',
  '| JPG and PNG sources | ' + bytes(sources) + ' |',
  '| All full-size WebP candidates | ' + bytes(fullBytes) + ' |',
  '| Selected versions including unchanged originals | ' + bytes(chosenBytes) + ' |',
  '| Potential savings per complete set | ' + bytes(sources - chosenBytes) + ' (' + percent(sources, chosenBytes) + ') |',
  '',
  'Counting each distinct source only once yields ' + unique.size + ' images, from ' + bytes(uniqueSizes[0]) + ' to ' +
    bytes(uniqueSizes[1]) + ' bytes. The ' + live.size + ' images referenced by the app alone went from ' +
    bytes(appOriginal) + ' to ' + bytes(appSelected) + ' bytes (' + percent(appOriginal, appSelected) + ' smaller at full size).',
  '',
  'Originals were retained. No disk space was reclaimed by deleting originals. The WebP set including responsive variants occupies ' +
    bytes(total) + ' bytes. Of these, ' + published.length + ' app files use ' +
    bytes(published.reduce((sum, [, size]) => sum + size, 0)) + ' bytes. Offline candidates are under optimized-images.',
  '',
  'Rows compare the same intrinsic width and height. Savings are against JPG/PNG sources, not earlier AVIF derivatives. Duplicate source paths count separately. Negative percentages mean the candidate grew. The saved-bytes column applies the 10% cutoff. Smaller variants qualify independently.',
  '',
  'WebP quality 82, effort 6. Transparent images and logos use lossless encoding. Source links and WebP sizes open the respective files. Rebuild this report with npm run optimize-images.',
  '',
  '| Source file | Original bytes | WebP bytes | Reduction | Saved bytes | Quality | Full-size decision |',
  '|---|---:|---:|---:|---:|---|---|',
  ...rows,
  '',
  '## Exclusions',
  '',
  'SVGs, existing WebPs, generated output, dependencies and private folders are outside the scan. Icons, metadata assets and animated images are excluded.',
  '',
  ...skipped.map(file => '- ' + file),
  '',
].join('\n');
await writeFile('IMAGE-OPTIMIZATION.md', summary);
console.log(summary.split('Rows compare')[0]);
