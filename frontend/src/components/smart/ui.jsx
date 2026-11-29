// Shared building blocks for the smart-feature pages — reuse the app's existing classes (hero-navy-card, surface-card).
import React from 'react';

export const PageHero = ({ icon: Icon, tag, title, children, tone = 'indigo' }) => {
  const tones = {
    indigo: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300',
    rose: 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300',
    emerald: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300',
    amber: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300',
    sky: 'bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300'
  };
  return (
    <div className="hero-navy-card space-y-2">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300" data-tone={tone}>
        {Icon && <Icon className="w-3.5 h-3.5" />}<span>{tag}</span>
      </div>
      <h1 className="text-2xl font-black text-slate-900 dark:text-white">{title}</h1>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">{children}</p>
    </div>
  );
};

export const Card = ({ title, right, children, className = '' }) => (
  <div className={`surface-card p-5 sm:p-6 space-y-4 ${className}`}>
    {(title || right) && (
      <div className="flex items-center justify-between gap-2">
        {title && <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>}
        {right}
      </div>
    )}
    {children}
  </div>
);

const inputCls = 'w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white text-xs font-medium';
export const Field = ({ label, children }) => (
  <label className="block text-xs">
    <span className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">{label}</span>
    {children}
  </label>
);
export const Input = (p) => <input {...p} className={`${inputCls} ${p.className || ''}`} />;
export const Textarea = (p) => <textarea {...p} className={`${inputCls} ${p.className || ''}`} />;
export const Select = ({ options, ...p }) => (
  <select {...p} className={`${inputCls} ${p.className || ''}`}>
    {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
  </select>
);

export const Btn = ({ variant = 'primary', className = '', ...p }) => {
  const v = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    ghost: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700',
    danger: 'bg-rose-700 hover:bg-rose-600 text-white',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white'
  };
  return <button {...p} className={`px-4 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 disabled:opacity-50 ${v[variant]} ${className}`} />;
};

export const Stat = ({ label, value, sub, tone = 'slate' }) => {
  const t = { slate: 'text-slate-900 dark:text-white', rose: 'text-rose-600', emerald: 'text-emerald-600', amber: 'text-amber-600', indigo: 'text-indigo-600' };
  return (
    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</span>
      <div className={`text-xl font-black mt-1 ${t[tone]}`}>{value}</div>
      {sub && <span className="text-[11px] text-slate-500">{sub}</span>}
    </div>
  );
};

export const LevelBadge = ({ level }) => {
  const c = {
    HIGH: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300', UNSAFE: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
    MODERATE: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300', CHECK: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    LOW: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
    MINIMAL: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300', OK: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
  }[level] || 'bg-slate-100 text-slate-600';
  return <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${c}`}>{level}</span>;
};

export const Empty = ({ children }) => (
  <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">{children}</div>
);

export const SyncNote = ({ isCloud }) => (
  <span className="text-[10px] font-bold text-slate-500">{isCloud ? '☁ Saved to your account' : '📱 Saved on this device — sign in to sync'}</span>
);

export const fmt = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
export const today = () => new Date().toISOString().slice(0, 10);
