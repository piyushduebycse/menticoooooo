import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { heroName, heroSizes, imageSet } from './imageSets';

export const home = renderToString(<App Router={StaticRouter} />);
export const preload = renderToString(
  <link rel="preload" as="image" type="image/avif" fetchPriority="high"
    imageSrcSet={imageSet(heroName, 'avif')} imageSizes={heroSizes} />
);
