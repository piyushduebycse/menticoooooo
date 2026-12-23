import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PurchaseProvider } from './hooks/usePurchaseAccess';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

const AuthModal = lazy(() => import('./components/AuthModal'));
const About = lazy(() => import('./pages/About'));
const Product = lazy(() => import('./pages/Product'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Contact = lazy(() => import('./pages/Contact'));
const Terms = lazy(() => import('./pages/Terms'));
const Login = lazy(() => import('./pages/Login'));

// Lightweight page transition loader
function PageLoadingFallback() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '0.75rem',
      }}
    >
      <div
        style={{
          width: '32px',
          height: '32px',
          border: '3px solid var(--border-main)',
          borderTopColor: 'var(--red-primary)',
          borderRadius: '50%',
          animation: 'spin 0.75s linear infinite',
        }}
      />
    </div>
  );
}

// Scroll to top helper on route navigation
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const titles = { '/': 'Social Freedom', '/purchase': 'Get the course', '/about': 'About Mentico', '/contact': 'Contact & support', '/terms': 'Terms & policies', '/login': 'Member sign in', '/library': 'My downloads' };
    document.title = `${titles[pathname] || 'Mentico'} · Mentico`;
    if (!hash) return;
    let targetId;
    try { targetId = decodeURIComponent(hash.slice(1)); } catch { return; }
    const scroll = () => {
      const target = document.getElementById(targetId);
      if (target) { target.scrollIntoView({ block: 'start' }); return true; }
      return false;
    };
    if (scroll()) return;
    const observer = new MutationObserver(() => { if (scroll()) observer.disconnect(); });
    observer.observe(document.body, { childList: true, subtree: true });
    const timeout = setTimeout(() => observer.disconnect(), 3000);
    return () => { observer.disconnect(); clearTimeout(timeout); };
  }, [pathname, hash]);

  return null;
}

function AuthDialog() {
  const { isAuthModalOpen } = useAuth();
  return isAuthModalOpen ? <Suspense fallback={null}><AuthModal /></Suspense> : null;
}

function AppLayout() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <div className={`app-wrapper ${isLandingPage ? 'landing-mode' : ''}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <main id="main-content" tabIndex={-1} data-page={location.pathname.split('/')[1] || 'home'} className={isLandingPage ? 'landing-main-content' : 'main-content'}>
        <ErrorBoundary>
          <Suspense fallback={<PageLoadingFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/restore" element={<Navigate to="/library" replace />} />
              <Route path="/about" element={<About />} />
              
              {/* Purchase Route (open to all visitors so they can buy directly) */}
              <Route path="/purchase" element={<Product />} />
              {/* Backward-compatibility alias for /product */}
              <Route path="/product" element={<Navigate to="/purchase" replace />} />

              {/* Library Download Route (requires authentication AND active purchase) */}
              <Route
                path="/library"
                element={
                  <ProtectedRoute requirePurchase={true}>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              {/* Backward-compatibility alias for /dashboard */}
              <Route path="/dashboard" element={<Navigate to="/library" replace />} />
              {/* Direct alias for Course downloads */}
              <Route path="/reader" element={<Navigate to="/library" replace />} />

              <Route path="/contact" element={<Contact />} />
              <Route path="/terms" element={<Terms />} />
              {/* Backward-compatibility redirect for legacy /legal */}
              <Route path="/legal" element={<Navigate to="/terms" replace />} />

              {/* Fallback route */}
              <Route path="*" element={<section className="brand-not-found container-narrow"><span className="badge-red">PAGE NOT FOUND</span><h1>A little off the path.</h1><p>This page isn't available. Head home to explore Social Freedom, or contact us if you need help.</p><div><Link className="btn btn-primary" to="/">Back to Mentico</Link><Link className="btn btn-secondary" to="/contact">Get help</Link></div></section>} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <AuthDialog />
    </div>
  );
}

export default function App({ Router = BrowserRouter }) {
  return (
    <ThemeProvider>
      <Router>
        <AuthProvider>
          <ScrollToTop />
          <PurchaseProvider>
            <AppLayout />
          </PurchaseProvider>
          <Analytics />
          <SpeedInsights />
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

