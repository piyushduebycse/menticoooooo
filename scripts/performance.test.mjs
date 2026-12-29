import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import photos from '../src/photos.js';
import { fullImage, heroName, heroSources } from '../src/imageSets.js';

// Run with node --test scripts/performance.test.mjs after npm run build.
const home = await readFile('dist/index.html', 'utf8');
const spa = await readFile('dist/spa.html', 'utf8');

test('only the homepage prerenders and preloads its responsive LCP image', () => {
  const links = home.match(/<link [^>]*as="image"[^>]*>/gi) || [];
  const sources = home.match(/<source [^>]*hero-conversation[^>]*>/gi) || [];
  const hero = home.match(/<img [^>]*class="hero-sketch-img"[^>]*>/)?.[0];
  assert.equal(links.length, 2);
  assert.equal(sources.length, links.length);
  for (const [i, preload] of links.entries()) {
    const source = sources[i];
    assert.ok(preload.includes('type="image/webp"'));
    assert.match(preload, /fetchpriority="high"/i);
    assert.ok(source.includes('type="image/webp"'));
    assert.ok(preload.includes('media="' + heroSources[i].media + '"'));
    assert.ok(source.includes('media="' + heroSources[i].media + '"'));
    for (const attribute of ['srcset', 'sizes']) {
      const expected = preload.match(new RegExp('image' + attribute + '="([^"]+)"', 'i'))?.[1];
      assert.ok(expected);
      assert.ok(source.toLowerCase().includes(attribute + '="' + expected + '"'));
    }
  }
  assert.match(hero, /fetchpriority="high"/i);
  assert.match(hero, /loading="eager"/);
  assert.ok(home.indexOf('hero-sketch-img') < home.indexOf('class="site-footer"'));
  assert.doesNotMatch(spa, /hero-conversation|hero-sketch-img/);
  assert.match(spa, /<div id="root"><\/div>/);
  for (const img of home.match(/<img [^>]+>/g)) {
    assert.match(img, /width="\d+"/);
    assert.match(img, /height="\d+"/);
    if (!img.includes('hero-sketch-img') && !img.includes('facebook.com')) assert.match(img, /loading="lazy"/);
  }
});

test('the brand story reserves playback for the client without preloading media', () => {
  const video = home.match(/<video\b[^>]*>/)?.[0];
  assert.ok(video);
  assert.match(video, /preload="none"/);
  assert.match(video, /\bmuted\b/);
  assert.match(video, /\bplaysinline\b/i);
  assert.doesNotMatch(video, /\b(src|autoplay|loop)\b/i);
  for (const shell of [home, spa]) {
    assert.doesNotMatch(shell, /\.mp4|as="video"/i);
  }
});

test('brand media has immutable filenames, a portrait poster and fast-start MP4s', async () => {
  const files = await readdir('dist/assets');
  for (const variant of ['desktop', 'mobile', 'poster']) {
    const name = files.find(file => file.startsWith('mentico-brand-' + variant + '.'));
    assert.ok(name, variant);
    const data = await readFile('dist/assets/' + name);
    const hash = createHash('sha256').update(data).digest('hex').slice(0, 12);
    const extension = variant === 'poster' ? 'webp' : 'mp4';
    assert.equal(name, `mentico-brand-${variant}.${hash}.${extension}`);
    if (variant === 'poster') {
      const { width, height } = await sharp(data).metadata();
      assert.equal(width * 16, height * 9);
      assert.ok(data.length < 40000);
    } else {
      assert.ok(data.indexOf('moov') > 0 && data.indexOf('moov') < data.indexOf('mdat'));
    }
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
  const expected = [];
  for (const [name, { src, width, height, variants }] of Object.entries(photos)) {
    const original = await readFile('dist' + src);
    const meta = await sharp(original).metadata();
    assert.equal(meta.autoOrient.width, width);
    assert.equal(meta.autoOrient.height, height);
    for (const [size, hash] of variants) {
      const basename = name + '-' + size + '.' + hash + '.webp';
      expected.push(basename);
      const url = '/assets/photos/' + basename;
      const file = await readFile('dist' + url);
      assert.equal(createHash('sha256').update(file).digest('hex').slice(0, 12), hash, url);
      const image = await sharp(file).metadata();
      assert.equal(image.format, 'webp');
      assert.ok(size <= width && file.length <= original.length * 0.90, url);
      assert.equal(image.width, size, url);
      assert.equal(image.height, Math.round(height * size / width), url);
      if (meta.hasAlpha) {
        // A fully opaque alpha channel can be elided by the WebP encoder.
        const alpha = input => input.ensureAlpha().extractChannel('alpha').raw().toBuffer();
        const resized = sharp(original).rotate().resize(size, image.height, { fit: 'fill' });
        assert.deepEqual(await alpha(sharp(file)), await alpha(resized), url);
      }
      if (name === heroName && heroSources[0].srcSet.includes(url)) assert.ok(file.length < 80000, url);
      if (size === width) assert.equal(fullImage(name), url);
    }
  }
  assert.deepEqual((await readdir('dist/assets/photos')).sort(), expected.sort());
});

test('full-size reader links and metadata retain their intended assets', () => {
  for (const id of [1, 2, 3]) {
    assert.ok(home.includes('href="' + fullImage('reader-chat-' + id) + '"'));
  }
  assert.ok(home.includes('property="og:image" content="/logo-square.png"'));
  assert.ok(home.includes('rel="icon" type="image/png" href="/favicon-64x64.png"'));
});
