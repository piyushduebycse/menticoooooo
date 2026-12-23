import photos from './photos.js';

export const heroName = 'hero-conversation-sketch';
export const heroSizes = '(max-width: 767px) calc(100vw - 12px), (max-width: 860px) calc(100vw - 40px), 820px';

function variantUrl(name, [width, hash]) {
  return `/assets/photos/${name}-${width}.${hash}.webp`;
}

// Standalone links and the checkout logo must retain the full source resolution.
export function fullImage(name) {
  const photo = photos[name];
  const full = photo.variants.find(([width]) => width === photo.width);
  return full ? variantUrl(name, full) : photo.src;
}

function imageSet(name, limit = Infinity) {
  return photos[name].variants
    .filter(([width]) => width <= limit)
    .map(variant => variantUrl(name, variant) + ' ' + variant[0] + 'w')
    .join(', ');
}

// The same mutually exclusive media conditions drive <picture> and <link>.
// Keep even high-DPR phones on the sub-80 KB sketch.
const mobile = '(max-width: 767px)';
export const heroSources = [
  { media: mobile, srcSet: imageSet(heroName, 1152) },
  { media: 'not all and ' + mobile, srcSet: imageSet(heroName) },
].filter(source => source.srcSet);

export function imageSources(name) {
  if (name === heroName) return heroSources;
  const srcSet = imageSet(name);
  return srcSet ? [{ srcSet }] : [];
}
