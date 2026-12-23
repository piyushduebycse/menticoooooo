import photos from './photos';

export const heroName = 'hero-conversation-sketch';
export const heroSizes = '(max-width: 767px) calc(100vw - 12px), (max-width: 860px) calc(100vw - 40px), 820px';

export function imageSet(name, format) {
  return photos[name].variants.map(([width, avif, webp]) =>
    `/assets/photos/${name}-${width}.${format === 'avif' ? avif : webp}.${format} ${width}w`
  ).join(', ');
}
