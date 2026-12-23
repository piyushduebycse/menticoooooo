import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { heroSources, heroSizes } from './imageSets';

export const home = renderToString(<App Router={StaticRouter} />);
export const preload = renderToString(heroSources.map(({ media, srcSet }) => (
  <link key={media} rel="preload" as="image" type="image/webp" fetchPriority="high"
    media={media} imageSrcSet={srcSet} imageSizes={heroSizes} />
)));
