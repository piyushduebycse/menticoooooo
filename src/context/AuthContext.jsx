import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { isRealFirebaseConfigured } from '../services/firebaseConfig';

const loadAuth = () => import('../services/firebase').then(module => module.firebaseAuthService);
const getIdToken = async (forceRefresh = false) => (await loadAuth()).getIdToken(forceRefresh);

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login'); // 'login' | 'signup'
  const [authRedirectPath, setAuthRedirectPath] = useState(null);

  // The anonymous homepage only needs an auth session when the menu opens.
  const { pathname } = useLocation();
  const [authRequested, setAuthRequested] = useState(false);
  const needsAuth = authRequested || isAuthModalOpen ||
    ['/login', '/library', '/purchase', '/about'].includes(pathname.toLowerCase().replace(/\/+$/, ''));

  useEffect(() => {
    if (!needsAuth) return;
    let cancelled = false;
    let unsubscribe;
    loadAuth().then(service => {
      if (cancelled) return;
      setAuthRequested(true);
      unsubscribe = service.onAuthChange(currentUser => {
        if (cancelled) return;
        setUser(currentUser);
        setLoading(false);
      });
    }).catch(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [needsAuth]);

  const login = async (email, password) => {
    const loggedUser = await (await loadAuth()).login(email, password);
    setUser(loggedUser);
    return loggedUser;
  };

  const signup = async (name, email, password) => {
    const newUser = await (await loadAuth()).signup(name, email, password);
    setUser(newUser);
    return newUser;
  };

  const loginDemo = async () => {
    const demoUser = await (await loadAuth()).loginDemo();
    setUser(demoUser);
    return demoUser;
  };

  const loginGoogle = async () => {
    const gUser = await (await loadAuth()).loginGoogle();
    setUser(gUser);
    return gUser;
  };

  const loginGoogleRedirect = async () => {
    return await (await loadAuth()).loginGoogleRedirect();
  };

  const logout = async () => {
    try {
      await (await loadAuth()).logout();
    } catch (err) {
      console.warn('[AuthContext] logout error:', err);
    }
    try {
      localStorage.removeItem('mentico_access_pass');
      window.dispatchEvent(new Event('storage'));
    } catch {}
    setUser(null);
  };

  const resetPassword = async (email) => {
    return await (await loadAuth()).resetPassword(email);
  };

  const sendVerificationEmail = async () => {
    return await (await loadAuth()).sendVerificationEmail();
  };

  const refreshUser = async () => {
    const updated = await (await loadAuth()).refreshUser();
    if (updated) {
      setUser(updated);
    }
    return updated;
  };

  const markPurchased = (purchaseData = {}) => {
    setUser((prev) => {
      const email = purchaseData.email || prev?.email;
      const uid = prev?.uid || purchaseData.userId;
      const updated = {
        ...(prev || {}),
        hasPurchased: true,
        hasPurchasedPdf: true,
        licenseKey: purchaseData.licenseKey || prev?.licenseKey || 'MENTICO-IN-7701-VIP',
        ...purchaseData,
      };

      if (uid || email) {
        loadAuth().then(service => service.savePurchase(uid, {
          ...purchaseData,
          email,
          licenseKey: updated.licenseKey,
        })).catch((err) => {
          console.warn('[AuthContext] savePurchase error:', err);
        });
      }

      return updated;
    });
  };

  const submitTicket = async (ticketData) => {
    return await (await loadAuth()).saveSupportTicket(ticketData);
  };

  const openAuthModal = (tab = 'login', redirectPath = null) => {
    setAuthModalTab(tab);
    setAuthRedirectPath(redirectPath);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        loginDemo,
        loginGoogle,
        loginGoogleRedirect,
        logout,
        resetPassword,
        sendVerificationEmail,
        getIdToken,
        refreshUser,
        markPurchased,
        submitTicket,
        isRealFirebase: isRealFirebaseConfigured,
        requestAuth: () => setAuthRequested(true),
        isAuthModalOpen,
        authModalTab,
        authRedirectPath,
        setAuthRedirectPath,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
