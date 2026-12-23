import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import photos from '../src/photos.js';

// Run with node --test scripts/performance.test.mjs after npm run build.
const home = await readFile('dist/index.html', 'utf8');
const spa = await readFile('dist/spa.html', 'utf8');

test('only the homepage prerenders and preloads its responsive LCP image', () => {
  const links = home.match(/<link [^>]*as="image"[^>]*>/gi) || [];
  assert.equal(links.length, 1);
  const preload = links[0];
  const source = home.match(/<source [^>]*hero-conversation-sketch[^>]*>/i)?.[0];
  const hero = home.match(/<img [^>]*class="hero-sketch-img"[^>]*>/)?.[0];
  assert.match(preload, /type="image\/avif"/);
  assert.match(source, /type="image\/avif"/);
  for (const attribute of ['srcset', 'sizes']) {
    const expected = preload.match(new RegExp('image' + attribute + '="([^"]+)"', 'i'))?.[1];
    assert.ok(expected);
    assert.ok(source.toLowerCase().includes(attribute + '="' + expected + '"'));
  }
  assert.match(hero, /fetchpriority="high"/i);
  assert.match(hero, /loading="eager"/);
  assert.ok(home.indexOf('hero-sketch-img') < home.indexOf('class="site-footer"'));
  assert.doesNotMatch(spa, /hero-conversation-sketch|hero-sketch-img/);
  assert.match(spa, /<div id="root"><\/div>/);
  for (const img of home.match(/<img [^>]+>/g)) {
    assert.match(img, /width="\d+"/);
    assert.match(img, /height="\d+"/);
    if (!img.includes('hero-sketch-img') && !img.includes('facebook.com')) assert.match(img, /loading="lazy"/);
  }
});

test('neither shell eagerly loads auth, checkout or remote fonts, and both keep the pixel', () => {
  for (const html of [home, spa]) {
    assert.doesNotMatch(html, /fonts\.(googleapis|gstatic)\.com|checkout\.razorpay\.com|\/assets\/(firebase|AuthModal|Product-|Dashboard-)/i);
    assert.equal(html.match(/window\.fbq\('track', 'PageView'\)/g)?.length, 1);
    assert.equal(html.match(/as="font"/g)?.length, 2);
  }
});

test('all responsive assets match the manifest, dimensions and content hashes', async () => {
  for (const [name, { width, height, variants }] of Object.entries(photos)) {
    const original = await sharp('dist/images/' + name + '.jpg').metadata();
    assert.equal(original.width, width);
    assert.equal(original.height, height);
    for (const [size, avif, webp] of variants) {
      for (const [format, hash] of Object.entries({ avif, webp })) {
        const url = '/assets/photos/' + name + '-' + size + '.' + hash + '.' + format;
        const file = await readFile('dist' + url);
        assert.equal(createHash('sha256').update(file).digest('hex').slice(0, 12), hash, url);
        const image = await sharp(file).metadata();
        assert.equal(image.width, size, url);
        assert.equal(image.height, Math.round(height * size / width), url);
        if (name === 'hero-conversation-sketch' && format === 'avif') assert.ok(file.length < 80000, url);
      }
    }
  }
});
