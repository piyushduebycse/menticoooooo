import { createContext, createElement, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

function storedToken() {
  try { return JSON.parse(localStorage.getItem('mentico_access_pass') || 'null')?.accessToken || ''; } catch { return ''; }
}
const PurchaseContext = createContext(null);

export function PurchaseProvider({ children }) {
  const { pathname } = useLocation();
  const library = /^\/library\/*$/i.test(pathname);
  const [token, setToken] = useState(storedToken);
  const [verified, setVerified] = useState({ token: '', access: null });
  useEffect(() => {
    const sync = () => setToken(storedToken());
    window.addEventListener('storage', sync);
    window.addEventListener('mentico:purchase', sync);
    return () => { window.removeEventListener('storage', sync); window.removeEventListener('mentico:purchase', sync); };
  }, []);
  useEffect(() => {
    // The library always makes its own authoritative check in ProtectedRoute.
    // Browser history can lead the React transition immediately after payment.
    if (!token || library || /^\/library\/*$/i.test(window.location.pathname)) return;
    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal });
        const data = await response.json();
        if (!controller.signal.aborted) setVerified({ token, access: response.ok && data.success && data.user?.hasPurchased === true ? data.user : null });
      } catch { if (!controller.signal.aborted) setVerified({ token, access: null }); }
    })();
    return () => controller.abort();
  }, [token, library]);
  const value = { access: token && verified.token === token ? verified.access : null, accessToken: token, setVerified };
  return createElement(PurchaseContext.Provider, { value }, children);
}

export default function usePurchaseAccess() {
  return useContext(PurchaseContext);
}
