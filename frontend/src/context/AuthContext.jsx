import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { fetchProfile, fetchMyRoles, mapProfile, updateProfile } from '../services/db';

/** Guest profile shown before sign-in (demo data only, nothing is saved). */
const GUEST_USER = {
  id: 'guest',
  name: 'Guest Farmer',
  phone: '',
  email: '',
  role: 'farmer',
  village: 'Taraori',
  district: 'Karnal',
  state: 'Haryana',
  landholdingAcres: 24.5,
  kccAccountNumber: '—',
  isKycVerified: false,
  aadhaarLinked: false,
  registeredSince: '2026',
  avatarUrl: '',
  points: 1240
};

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(GUEST_USER);
  const [roles, setRoles] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot'

  const userId = session?.user?.id || null;
  const isAuthenticated = Boolean(userId);

  const loadProfile = useCallback(async (uid, email) => {
    try {
      const [p, r] = await Promise.all([fetchProfile(uid), fetchMyRoles(uid)]);
      if (p) setCurrentUser(mapProfile(p, email));
      setRoles(r);
    } catch (err) {
      console.warn('Profile load failed', err);
    }
  }, []);

  useEffect(() => {
    // Listener first, then read the existing session
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'SIGNED_OUT') { setCurrentUser(GUEST_USER); setRoles([]); }
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId) {
      loadProfile(userId, session?.user?.email);
      setIsAuthModalOpen(false);
    }
  }, [userId, loadProfile]); // eslint-disable-line react-hooks/exhaustive-deps

  const refreshProfile = useCallback(() => userId && loadProfile(userId, session?.user?.email), [userId, session, loadProfile]);

  const signInWithEmail = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { ok: false, message: error.message };
    return { ok: true };
  };

  const signUpWithEmail = async ({ email, password, name }) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: window.location.origin, data: { full_name: name?.trim() || undefined } }
    });
    if (error) return { ok: false, message: error.message };
    return { ok: true, needsConfirmation: !data.session };
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
    if (error) return { ok: false, message: error.message || 'Google sign-in failed' };
    return { ok: true };
  };

  const resetPassword = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
    if (error) return { ok: false, message: error.message };
    return { ok: true };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(GUEST_USER);
    setRoles([]);
  };

  const saveProfile = async (patch) => {
    if (!userId) { setCurrentUser(prev => ({ ...prev, ...patch })); return; }
    const row = await updateProfile(userId, patch);
    setCurrentUser(mapProfile(row, session?.user?.email));
  };

  const switchRole = (newRole) => saveProfile({ role: newRole }).catch(() => {});

  const requireAuth = (mode = 'login') => {
    if (isAuthenticated) return true;
    setAuthMode(mode);
    setIsAuthModalOpen(true);
    return false;
  };

  return (
    <AuthContext.Provider value={{
      session, userId, authLoading, currentUser, setCurrentUser, isAuthenticated,
      isAdmin: roles.includes('admin'), roles,
      isAuthModalOpen, setIsAuthModalOpen, authMode, setAuthMode,
      signInWithEmail, signUpWithEmail, signInWithGoogle, resetPassword,
      logout, switchRole, saveProfile, refreshProfile, requireAuth
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
