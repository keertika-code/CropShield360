import React, { useState, useEffect } from 'react';
import { X, Mail, KeyRound, User, Eye, EyeOff, ShieldCheck, Loader2, LogOut, Sprout, Building2, GraduationCap, Users, Trophy, Database, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

const GoogleG = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
);

const PERSONAS = [
  { id: 'farmer', en: 'Farmer', hi: 'किसान', icon: Sprout },
  { id: 'fpo', en: 'FPO', hi: 'एफपीओ', icon: Users },
  { id: 'corporate', en: 'Buyer', hi: 'खरीदार', icon: Building2 },
  { id: 'expert', en: 'Expert', hi: 'विशेषज्ञ', icon: GraduationCap }
];

function Field({ icon: Icon, children }) {
  return (
    <label className="cs-auth-field">
      <Icon className="w-4 h-4 shrink-0 opacity-60" />
      {children}
    </label>
  );
}

function ProfilePanel({ onClose }) {
  const { currentUser, saveProfile, logout, isAdmin } = useAuth();
  const { toast, crops, khataEntries, dataStatus } = useApp();
  const { lang } = useLanguage();
  const [form, setForm] = useState({ name: currentUser.name, phone: currentUser.phone, district: currentUser.district, state: currentUser.state, village: currentUser.village, role: currentUser.role });
  const [busy, setBusy] = useState(false);
  const L = (en, hi) => (lang === 'hi' ? hi : en);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await saveProfile(form); toast(L('Profile saved', 'प्रोफ़ाइल सेव हुई'), 'success'); }
    catch (err) { toast(err.message, 'error'); }
    setBusy(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="cs-auth-avatar">{currentUser.name?.charAt(0) || 'K'}</div>
        <div className="min-w-0">
          <h3 className="cs-display text-2xl text-slate-900 truncate">{currentUser.name}</h3>
          <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className="cs-chip cs-chip-green"><Database className="w-3 h-3" /> {dataStatus === 'synced' ? L('Synced to cloud', 'क्लाउड से जुड़ा') : L('Syncing…', 'सिंक हो रहा…')}</span>
            {isAdmin && <span className="cs-chip cs-chip-gold"><ShieldCheck className="w-3 h-3" /> Admin</span>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="cs-stat"><Trophy className="w-4 h-4 text-violet-600" /><b>{currentUser.points ?? 0}</b><span>{L('Points', 'अंक')}</span></div>
        <div className="cs-stat"><Sprout className="w-4 h-4 text-blue-600" /><b>{crops.length}</b><span>{L('Crops', 'फसलें')}</span></div>
        <div className="cs-stat"><CheckCircle2 className="w-4 h-4 text-blue-600" /><b>{khataEntries.length}</b><span>{L('Ledger', 'खाता')}</span></div>
      </div>

      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-4 gap-2">
          {PERSONAS.map(p => (
            <button type="button" key={p.id} onClick={() => setForm(f => ({ ...f, role: p.id }))} className={`cs-persona ${form.role === p.id ? 'is-active' : ''}`}>
              <p.icon className="w-4 h-4" /><span>{L(p.en, p.hi)}</span>
            </button>
          ))}
        </div>
        <Field icon={User}><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder={L('Full name', 'पूरा नाम')} maxLength={80} required /></Field>
        <div className="grid grid-cols-2 gap-2">
          <Field icon={User}><input value={form.village || ''} onChange={e => setForm(f => ({ ...f, village: e.target.value }))} placeholder={L('Village', 'गांव')} maxLength={60} /></Field>
          <Field icon={User}><input value={form.district || ''} onChange={e => setForm(f => ({ ...f, district: e.target.value }))} placeholder={L('District', 'ज़िला')} maxLength={60} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field icon={User}><input value={form.state || ''} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} placeholder={L('State', 'राज्य')} maxLength={60} /></Field>
          <Field icon={User}><input value={form.phone || ''} onChange={e => setForm(f => ({ ...f, phone: e.target.value.replace(/[^\d+ ]/g, '') }))} placeholder={L('Mobile', 'मोबाइल')} maxLength={16} /></Field>
        </div>
        <button disabled={busy} className="cs-btn-primary w-full">{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : L('Save profile', 'प्रोफ़ाइल सेव करें')}</button>
      </form>
      <button onClick={async () => { await logout(); onClose(); toast(L('Signed out', 'लॉग आउट हुए'), 'info'); }} className="cs-btn-ghost w-full"><LogOut className="w-4 h-4" /> {L('Sign out', 'लॉग आउट')}</button>
    </div>
  );
}

export default function AuthModal() {
  const { lang } = useLanguage();
  const { isAuthenticated, isAuthModalOpen, setIsAuthModalOpen, authMode, setAuthMode, signInWithEmail, signUpWithEmail, signInWithGoogle, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const L = (en, hi) => (lang === 'hi' ? hi : en);

  useEffect(() => { setError(''); setNotice(''); }, [authMode, isAuthModalOpen]);
  useEffect(() => {
    if (!isAuthModalOpen) return;
    const onKey = (e) => e.key === 'Escape' && setIsAuthModalOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAuthModalOpen, setIsAuthModalOpen]);

  if (!isAuthModalOpen) return null;
  const close = () => setIsAuthModalOpen(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setNotice('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError(L('Enter a valid email address', 'सही ईमेल लिखें')); return; }
    if (authMode !== 'forgot' && password.length < 6) { setError(L('Password must be at least 6 characters', 'पासवर्ड कम से कम 6 अक्षर का हो')); return; }
    setBusy(true);
    let res;
    if (authMode === 'login') res = await signInWithEmail(email, password);
    else if (authMode === 'register') res = await signUpWithEmail({ email, password, name });
    else res = await resetPassword(email);
    setBusy(false);
    if (!res.ok) { setError(res.message); return; }
    if (authMode === 'register' && res.needsConfirmation) setNotice(L('Check your inbox — confirm your email, then sign in.', 'अपना ईमेल खोलें, पुष्टि करें और फिर लॉगिन करें।'));
    if (authMode === 'forgot') setNotice(L('Password reset link sent to your email.', 'पासवर्ड रीसेट लिंक ईमेल पर भेजा गया।'));
  };

  const google = async () => {
    setError(''); setBusy(true);
    const res = await signInWithGoogle();
    setBusy(false);
    if (!res.ok) setError(res.message);
  };

  return (
    <div className="cs-auth-backdrop" onClick={close} role="dialog" aria-modal="true" aria-label="Sign in">
      <div className="cs-auth-card" onClick={e => e.stopPropagation()}>
        <aside className="cs-auth-side">
          <div className="cs-auth-brand"><ShieldCheck className="w-5 h-5" /> CropShield <b>360</b></div>
          <h2 className="cs-display">{L('Your farm, safely in the cloud.', 'आपका खेत, सुरक्षित क्लाउड में।')}</h2>
          <ul>
            <li>{L('Crops, ledger & photos saved to your account', 'फसल, खाता और फोटो आपके खाते में सेव')}</li>
            <li>{L('AI disease diagnosis from a leaf photo', 'पत्ती की फोटो से AI रोग पहचान')}</li>
            <li>{L('Sell directly to verified buyers', 'सत्यापित खरीदारों को सीधे बेचें')}</li>
          </ul>
          <p className="cs-auth-foot">{L('Starter farm with sample data is created on sign-up.', 'साइन-अप पर नमूना खेत अपने आप बनता है।')}</p>
        </aside>

        <section className="cs-auth-main">
          <button onClick={close} className="cs-auth-close" aria-label="Close"><X className="w-4 h-4" /></button>
          {isAuthenticated ? <ProfilePanel onClose={close} /> : (
            <>
              <div className="cs-auth-tabs">
                <button className={authMode === 'login' ? 'is-active' : ''} onClick={() => setAuthMode('login')}>{L('Sign in', 'लॉगिन')}</button>
                <button className={authMode === 'register' ? 'is-active' : ''} onClick={() => setAuthMode('register')}>{L('Create account', 'नया खाता')}</button>
              </div>
              <h3 className="cs-display text-2xl text-slate-900 mt-5">
                {authMode === 'login' ? L('Welcome back, Kisan', 'स्वागत है, किसान भाई') : authMode === 'register' ? L('Join CropShield 360', 'क्रॉपशील्ड 360 से जुड़ें') : L('Reset your password', 'पासवर्ड रीसेट करें')}
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-5">{L('Free for farmers. Your data stays private to you.', 'किसानों के लिए मुफ़्त। आपका डेटा सिर्फ़ आपका।')}</p>

              {authMode !== 'forgot' && (
                <>
                  <button onClick={google} disabled={busy} className="cs-google-btn"><GoogleG /> <span>Continue with Google</span></button>
                  <div className="cs-auth-or"><span>{L('or with email', 'या ईमेल से')}</span></div>
                </>
              )}

              <form onSubmit={submit} className="space-y-3">
                {authMode === 'register' && (
                  <Field icon={User}><input value={name} onChange={e => setName(e.target.value)} placeholder={L('Full name', 'पूरा नाम')} maxLength={80} autoComplete="name" /></Field>
                )}
                <Field icon={Mail}><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" maxLength={160} required /></Field>
                {authMode !== 'forgot' && (
                  <Field icon={KeyRound}>
                    <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder={L('Password (min 6)', 'पासवर्ड (कम से कम 6)')} autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} maxLength={72} required />
                    <button type="button" onClick={() => setShowPw(s => !s)} aria-label="Toggle password" className="opacity-60 hover:opacity-100">{showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                  </Field>
                )}
                {error && <p className="cs-auth-error" role="alert">{error}</p>}
                {notice && <p className="cs-auth-notice">{notice}</p>}
                <button type="submit" disabled={busy} className="cs-btn-primary w-full">
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : authMode === 'login' ? L('Sign in', 'लॉगिन करें') : authMode === 'register' ? L('Create free account', 'मुफ़्त खाता बनाएं') : L('Send reset link', 'रीसेट लिंक भेजें')}
                </button>
              </form>
              <div className="flex justify-between text-xs mt-4">
                {authMode === 'login'
                  ? <button className="cs-link" onClick={() => setAuthMode('forgot')}>{L('Forgot password?', 'पासवर्ड भूल गए?')}</button>
                  : <button className="cs-link" onClick={() => setAuthMode('login')}>{L('Back to sign in', 'लॉगिन पर वापस')}</button>}
                <button className="cs-link" onClick={close}>{L('Continue as guest', 'मेहमान के रूप में देखें')}</button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
