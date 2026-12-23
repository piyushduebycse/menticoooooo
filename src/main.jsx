import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './fonts.css';
import './index.css';
import './brand.css';
import { firebaseConfig, isRealFirebaseConfigured } from './services/firebaseConfig';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

// Polyfill Promise.withResolvers for browsers and environments running modern pdfjs-dist
if (typeof Promise !== 'undefined' && typeof Promise.withResolvers === 'undefined') {
  Promise.withResolvers = function () {
    let resolve, reject;
    const promise = new Promise((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  };
}

// Start attribution independently of auth and rendering, once per document.
if (isRealFirebaseConfigured && firebaseConfig.measurementId &&
    !location.hostname.includes('localhost') && !location.hostname.includes('127.0.0.1')) {
  import('./services/firebaseAnalytics').then(({ startAnalytics }) => startAnalytics()).catch(() => {});
}

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);

if (root.hasChildNodes() && window.location.pathname === '/') {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
