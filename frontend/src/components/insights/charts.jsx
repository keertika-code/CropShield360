// Shared chart wrappers so every page's insights look the same.
import React from 'react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, RadialBarChart, RadialBar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, PolarAngleAxis } from 'recharts';
import { BarChart3 } from 'lucide-react';

export const PALETTE = ['#10b981', '#6366f1', '#f59e0b', '#e11d48', '#0ea5e9', '#8b5cf6', '#14b8a6', '#f97316'];
const tick = { fontSize: 11, fill: '#94a3b8' };
const tip = { contentStyle: { borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 } };
export const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
export const short = (s, n = 14) => { const t = String(s || '').split('(')[0].trim(); return t.length > n ? t.slice(0, n) + '…' : t; };

export const InsightsSection = ({ title = 'Insights & Analytics', sub, children }) => (
  <section className="space-y-4 pt-2">
    <div className="flex items-center gap-2">
      <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center"><BarChart3 className="w-4 h-4" /></span>
      <div>
        <h2 className="text-base font-black text-slate-900 dark:text-white">{title}</h2>
        {sub && <p className="text-[11px] text-slate-500">{sub}</p>}
      </div>
    </div>
    {children}
  </section>
);

export const ChartCard = ({ title, sub, children, className = '', h = 'h-56' }) => (
  <div className={`surface-card p-5 space-y-3 ${className}`}>
    <div>
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
      {sub && <p className="text-[11px] text-slate-500">{sub}</p>}
    </div>
    <div className={h}>{children}</div>
  </div>
);

export const KpiRow = ({ items }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
    {items.map((k) => (
      <div key={k.label} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{k.label}</span>
        <div className="text-xl font-black mt-1" style={{ color: k.color }}>{k.value}</div>
        {k.sub && <span className="text-[11px] text-slate-500">{k.sub}</span>}
      </div>
    ))}
  </div>
);

export const DataTable = ({ title, columns, rows, empty = 'No data yet.' }) => (
  <div className="surface-card p-5 space-y-3">
    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
    {rows.length === 0 ? <p className="text-xs text-slate-500">{empty}</p> : (
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead><tr className="text-left text-slate-500 border-b border-slate-200 dark:border-slate-800">{columns.map(c => <th key={c.key} className={`py-2 pr-3 font-bold ${c.right ? 'text-right' : ''}`}>{c.label}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => (
            <tr key={r.id || i} className="border-b border-slate-100 dark:border-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/40">
              {columns.map(c => <td key={c.key} className={`py-2 pr-3 ${c.right ? 'text-right font-mono' : ''}`}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>))}</tbody>
        </table>
      </div>
    )}
  </div>
);

export const SimpleBar = ({ data, x, bars, stacked, horizontal, money }) => (
  <ResponsiveContainer>
    <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ left: horizontal ? 10 : -10, right: 10 }}>
      <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
      {horizontal ? <XAxis type="number" tick={tick} /> : <XAxis dataKey={x} tick={tick} />}
      {horizontal ? <YAxis type="category" dataKey={x} tick={tick} width={110} /> : <YAxis tick={tick} tickFormatter={money ? (v) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : v) : undefined} />}
      <Tooltip {...tip} formatter={money ? (v) => inr(v) : undefined} />
      {bars.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
      {bars.map((b, i) => <Bar key={b.key} dataKey={b.key} name={b.name || b.key} fill={b.color || PALETTE[i]} stackId={stacked ? 's' : undefined} radius={stacked ? 0 : [6, 6, 6, 6]} />)}
    </BarChart>
  </ResponsiveContainer>
);

export const SimpleLine = ({ data, x, lines, area, money, domain }) => {
  const Chart = area ? AreaChart : LineChart;
  return (
    <ResponsiveContainer>
      <Chart data={data} margin={{ left: -10, right: 10 }}>
        <defs>{lines.map((l, i) => <linearGradient key={l.key} id={`g-${l.key}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={l.color || PALETTE[i]} stopOpacity={0.45} /><stop offset="100%" stopColor={l.color || PALETTE[i]} stopOpacity={0} /></linearGradient>)}</defs>
        <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
        <XAxis dataKey={x} tick={tick} /><YAxis tick={tick} domain={domain || ['auto', 'auto']} />
        <Tooltip {...tip} formatter={money ? (v) => inr(v) : undefined} />
        {lines.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
        {lines.map((l, i) => area
          ? <Area key={l.key} type="monotone" dataKey={l.key} name={l.name || l.key} stroke={l.color || PALETTE[i]} fill={`url(#g-${l.key})`} strokeWidth={2.5} />
          : <Line key={l.key} type="monotone" dataKey={l.key} name={l.name || l.key} stroke={l.color || PALETTE[i]} strokeWidth={2.5} dot={{ r: 3 }} />)}
      </Chart>
    </ResponsiveContainer>
  );
};

export const Donut = ({ data, money }) => (
  <ResponsiveContainer>
    <PieChart>
      <Pie data={data} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={2}>
        {data.map((d, i) => <Cell key={d.name} fill={d.color || PALETTE[i % PALETTE.length]} />)}
      </Pie>
      <Tooltip {...tip} formatter={money ? (v) => inr(v) : undefined} />
      <Legend wrapperStyle={{ fontSize: 11 }} />
    </PieChart>
  </ResponsiveContainer>
);

export const Gauge = ({ value, label, color = '#10b981' }) => (
  <ResponsiveContainer>
    <RadialBarChart innerRadius="70%" outerRadius="100%" data={[{ value }]} startAngle={210} endAngle={-30}>
      <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
      <RadialBar dataKey="value" cornerRadius={12} fill={color} background={{ fill: '#e2e8f0' }} />
      <text x="50%" y="48%" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 28, fontWeight: 900, fill: color }}>{value}</text>
      <text x="50%" y="64%" textAnchor="middle" style={{ fontSize: 11, fill: '#94a3b8' }}>{label}</text>
    </RadialBarChart>
  </ResponsiveContainer>
);
