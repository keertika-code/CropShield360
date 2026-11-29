import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') setReady(true);
    });
    if (window.location.hash.includes('type=recovery')) setReady(true);
    supabase.auth.getSession().then(({ data: s }) => s.session && setReady(true));
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return setError('Password must be at least 6 characters');
    setStatus('busy');
    const { error: err } = await supabase.auth.updateUser({ password });
    if (err) { setError(err.message); setStatus('idle'); return; }
    setStatus('done');
  };

  return (
    <div className="cs-auth-backdrop" style={{ position: 'fixed' }}>
      <div className="cs-auth-card" style={{ maxWidth: 440, gridTemplateColumns: '1fr' }}>
        <section className="cs-auth-main">
          <h1 className="cs-display text-3xl text-slate-900">Set a new password</h1>
          {status === 'done' ? (
            <div className="mt-6 space-y-4">
              <p className="cs-auth-notice">Password updated. You are signed in.</p>
              <a href="/" className="cs-btn-primary w-full">Open CropShield 360</a>
            </div>
          ) : !ready ? (
            <p className="text-sm text-slate-500 mt-4">Open this page from the reset link in your email.</p>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-3">
              <label className="cs-auth-field">
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password (min 6)" maxLength={72} autoComplete="new-password" required />
              </label>
              {error && <p className="cs-auth-error">{error}</p>}
              <button disabled={status === 'busy'} className="cs-btn-primary w-full">{status === 'busy' ? 'Saving…' : 'Update password'}</button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
