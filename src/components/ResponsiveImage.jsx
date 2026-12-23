import photos from '../photos';
import { imageSources, heroName } from '../imageSets';

export default function ResponsiveImage({ name, sizes, alt, ...props }) {
  const { src, width, height } = photos[name];
  const hero = name === heroName;
  return (
    <picture className="responsive-image">
      {imageSources(name).map(({ media, srcSet }) => (
        <source key={media || name} type="image/webp" media={media} srcSet={srcSet} sizes={sizes} />
      ))}
      <img
        src={src}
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
