import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';

// Only the public, anonymous homepage is rendered at build time.
await build({
  configFile: false,
  publicDir: false,
  logLevel: 'warn',
  oxc: { jsx: { runtime: 'automatic' } },
  build: {
    ssr: 'src/prerender.jsx',
    outDir: 'dist-ssr/home',
    rollupOptions: { output: { entryFileNames: 'render.mjs' } },
  },
});
const { home, preload } = await import('../dist-ssr/home/render.mjs');
const html = await readFile('dist/index.html', 'utf8');
// Discover render-blocking styles before the module graph on slow connections.
const styles = html.match(/<link rel="stylesheet"[^>]*>/g) || [];
const shell = html.replace(/    <link rel="stylesheet"[^>]*>\s*/g, '')
  .replace('<title>', () => styles.join('\n    ') + '\n    <title>');
const root = '<div id="root"></div>';
if (!shell.includes(root) || !home.includes('hero-sketch-img') || !preload.toLowerCase().includes('imagesrcset')) {
  throw new Error('Homepage markup or responsive preload missing');
}
await writeFile('dist/spa.html', shell);
await writeFile('dist/index.html', shell
  .replace('<title>', () => preload + '\n    <title>')
  .replace(root, () => '<div id="root">' + home + '</div>'));
