import photos from '../photos';
import { imageSet, heroName } from '../imageSets';

export default function ResponsiveImage({ name, sizes, alt, ...props }) {
  const { width, height } = photos[name];
  const hero = name === heroName;
  return (
    <picture className="responsive-image">
      <source type="image/avif" srcSet={imageSet(name, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={imageSet(name, 'webp')} sizes={sizes} />
      <img
        src={`/images/${name}.jpg`}
        width={width}
        height={height}
        alt={alt}
        loading={hero ? 'eager' : 'lazy'}
        fetchPriority={hero ? 'high' : undefined}
        decoding="async"
        {...props}
      />
    </picture>
  );
}
