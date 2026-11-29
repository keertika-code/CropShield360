import React, { useEffect, useState } from 'react';
import { Lock, RefreshCw, Users, Sprout, ShoppingBag, FileWarning, ScanLine, MessagesSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { adminStats } from '../services/db';

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

/** Live platform KPIs from the database — only admins can load them (checked in the database). */
export default function AdminLiveStats() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true); setError('');
    try { setStats(await adminStats()); } catch (e) { setError(e.message || 'Could not load stats'); } finally { setLoading(false); }
  };
  useEffect(() => { if (isAdmin) load(); }, [isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isAdmin) {
    return (
      <div className="cs-panel p-5 flex items-start gap-3">
        <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <b className="text-slate-900 text-sm">Live platform numbers are for admins only</b>
          <p className="text-xs text-slate-500 mt-1">{isAuthenticated ? 'Your account is a farmer account. Ask the platform owner to grant admin access.' : 'Sign in with an admin account to see real farmer, crop, deal and claim totals.'} The registry below is a demo preview.</p>
        </div>
      </div>
    );
  }

  const cards = stats ? [
    [Users, 'Farmers', stats.farmers, `${Number(stats.acres).toFixed(1)} acres mapped`],
    [Sprout, 'Crops tracked', stats.crops, 'across all farms'],
    [ShoppingBag, 'Buyer demands', stats.demands, `${stats.pending_demands} awaiting verification`],
    [ShoppingBag, 'Deal offers', stats.offers, `${inr(stats.offer_value)} offered`],
    [FileWarning, 'Damage claims', stats.damage_reports, `${stats.open_damage_reports} open`],
    [ScanLine, 'AI scans', stats.disease_scans, `${stats.posts} forum posts · ${stats.pool_members} pool joins`]
  ] : [];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="cs-eyebrow-dark"><MessagesSquare className="w-3.5 h-3.5" /> Live from database</span>
        <button onClick={load} className="cs-btn-ghost !py-1.5 !px-3 text-xs" disabled={loading}><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh</button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {(stats ? cards : Array.from({ length: 6 }, () => null)).map((c, i) => {
          if (!c) return <div key={i} className="cs-panel p-4 h-[104px] animate-pulse" />;
          const [Icon, label, value, sub] = c;
          return (
            <div key={label} className="cs-panel p-4">
              <Icon className="w-4 h-4 text-emerald-700" />
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mt-2">{label}</span>
              <b className="block cs-display text-2xl text-slate-900">{Number(value || 0).toLocaleString('en-IN')}</b>
              <span className="block text-[11px] text-slate-500 truncate">{sub}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
