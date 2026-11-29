import React, { useEffect, useMemo, useState } from 'react';
import { MapPinned, ShieldAlert, Lock, Trash2, Send } from 'lucide-react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import * as db from '../../services/db';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { CROPS } from '../../services/smartEngine';
import { PageHero, Card, Field, Select, Input, Textarea, Btn, Stat, Empty } from './ui';

// Shown when signed out / backend unreachable so the map is never empty in a demo.
const DEMO_CLUSTERS = [
  { grid_lat: 29.7, grid_lng: 77.0, crop: 'Mustard', threat: 'White Rust', reports: 6, verified: 2, last_seen: '' },
  { grid_lat: 29.6, grid_lng: 76.9, crop: 'Wheat', threat: 'Yellow Rust', reports: 4, verified: 1, last_seen: '' },
  { grid_lat: 29.8, grid_lng: 77.1, crop: 'Wheat', threat: 'Aphid', reports: 3, verified: 0, last_seen: '' },
  { grid_lat: 29.5, grid_lng: 77.2, crop: 'Potato', threat: 'Late Blight', reports: 5, verified: 3, last_seen: '' }
];
const distKm = (a, b, c, d) => { const R = 6371, r = Math.PI / 180; const x = (c - a) * r, y = (d - b) * r * Math.cos(((a + c) / 2) * r); return Math.sqrt(x * x + y * y) * R; };

export default function ThreatRadarView() {
  const { farmLocation, toast } = useApp();
  const { isAuthenticated, requireAuth } = useAuth();
  const [clusters, setClusters] = useState([]);
  const [isDemo, setIsDemo] = useState(true);
  const [mine, setMine] = useState([]);
  const [form, setForm] = useState({ crop: 'Mustard', threat: 'White Rust', severity: 'medium', symptoms: '', consent: false });
  const [radius, setRadius] = useState(25);
  const lat = Number(farmLocation?.lat ?? 29.69), lng = Number(farmLocation?.lng ?? 76.99);

  const load = async () => {
    if (!isAuthenticated) { setClusters(DEMO_CLUSTERS); setIsDemo(true); return; }
    try {
      const [c, m] = await Promise.all([db.loadThreatClusters(), db.listMyThreatReports()]);
      setClusters(c.length ? c : DEMO_CLUSTERS); setIsDemo(!c.length); setMine(m);
    } catch { setClusters(DEMO_CLUSTERS); setIsDemo(true); }
  };
  useEffect(() => { load(); }, [isAuthenticated]); // eslint-disable-line

  const withDist = useMemo(() => clusters.map(c => ({ ...c, km: Math.round(distKm(lat, lng, Number(c.grid_lat), Number(c.grid_lng))), reports: Number(c.reports), verified: Number(c.verified) })), [clusters, lat, lng]);
  const nearby = withDist.filter(c => c.km <= radius).sort((a, b) => a.km - b.km);

  const submit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { requireAuth('login'); return; }
    if (!form.consent) { toast('Please give location consent first', 'error'); return; }
    if (!form.threat.trim()) { toast('Enter the suspected pest/disease', 'error'); return; }
    try {
      await db.insertThreatReport({ ...form, lat, lng });
      toast('Report submitted — thank you! / रिपोर्ट भेजी गई', 'success');
      setForm(f => ({ ...f, symptoms: '', consent: false })); load();
    } catch (err) {
      toast(String(err.message).includes('uq_threat_daily') || String(err.code) === '23505' ? 'You already reported this today' : `Could not submit: ${err.message}`, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHero icon={MapPinned} tone="rose" tag="Neighbourhood Threat Radar · Community intelligence" title="What is attacking crops near you?">
        Farmers report suspected pests/diseases. Reports are grouped into ~11 km zones and shown only when <b>3 or more farmers</b> report the same threat.
        <span className="block mt-1 font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1"><Lock className="w-3 h-3" />Individual farm locations are never shown. Unverified clusters are not confirmed outbreaks.</span>
      </PageHero>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Active clusters" value={withDist.length} />
        <Stat label={`Within ${radius} km`} value={nearby.length} tone={nearby.length ? 'rose' : 'emerald'} />
        <Stat label="Expert verified" value={withDist.filter(c => c.verified > 0).length} tone="indigo" />
        <Stat label="My reports" value={mine.length} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" title="Regional threat map" right={isDemo && <span className="text-[10px] font-bold text-amber-600">Sample data</span>}>
          <div className="h-72">
            <ResponsiveContainer>
              <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis type="number" dataKey="grid_lng" name="Lng" domain={['dataMin - 0.15', 'dataMax + 0.15']} tick={{ fontSize: 10 }} />
                <YAxis type="number" dataKey="grid_lat" name="Lat" domain={['dataMin - 0.15', 'dataMax + 0.15']} tick={{ fontSize: 10 }} />
                <ZAxis type="number" dataKey="reports" range={[120, 900]} />
                <Tooltip content={({ payload }) => payload?.[0] ? (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs">
                    <b>{payload[0].payload.threat || 'Your farm'}</b> {payload[0].payload.crop && `· ${payload[0].payload.crop}`}<br />
                    {payload[0].payload.reports ? `${payload[0].payload.reports} farmers · ${payload[0].payload.km} km away` : 'You are here'}
                  </div>) : null} />
                <Scatter data={withDist}>{withDist.map((c, i) => <Cell key={i} fill={c.verified > 0 ? '#e11d48' : '#f59e0b'} fillOpacity={0.6} />)}</Scatter>
                <Scatter data={[{ grid_lat: lat, grid_lng: lng, reports: 1 }]} fill="#4f46e5" shape="star" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 text-[11px] text-slate-500"><span>🔴 Expert verified</span><span>🟠 Unverified cluster</span><span>⭐ Your farm</span></div>
        </Card>

        <Card title="Report a suspected threat">
          <form onSubmit={submit} className="space-y-3">
            <Field label="Crop"><Select value={form.crop} onChange={e => setForm({ ...form, crop: e.target.value })} options={CROPS} /></Field>
            <Field label="Suspected pest / disease"><Input value={form.threat} maxLength={80} onChange={e => setForm({ ...form, threat: e.target.value })} /></Field>
            <Field label="Severity"><Select value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })} options={['low', 'medium', 'high']} /></Field>
            <Field label="Symptoms seen"><Textarea rows={3} maxLength={500} value={form.symptoms} onChange={e => setForm({ ...form, symptoms: e.target.value })} /></Field>
            <label className="flex gap-2 text-[11px] text-slate-600 dark:text-slate-300"><input type="checkbox" checked={form.consent} onChange={e => setForm({ ...form, consent: e.target.checked })} />I consent to share my approximate location (grouped, never shown individually).</label>
            <Btn type="submit" variant="danger"><Send className="w-3.5 h-3.5" />Submit report</Btn>
          </form>
        </Card>
      </div>

      <Card title={`Warnings near you`} right={<Select value={radius} onChange={e => setRadius(Number(e.target.value))} options={[10, 25, 50, 100].map(v => ({ value: v, label: `${v} km` }))} className="!w-24" />}>
        {nearby.length === 0 ? <Empty>No threat clusters within {radius} km. Keep scouting weekly.</Empty> : nearby.map((c, i) => (
          <div key={i} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-3">
            <ShieldAlert className={`w-5 h-5 shrink-0 ${c.verified ? 'text-rose-600' : 'text-amber-500'}`} />
            <div className="text-xs space-y-0.5">
              <b className="text-slate-900 dark:text-white">{c.threat} in {c.crop}</b> <span className="text-slate-500">· ~{c.km} km · {c.reports} farmers{c.verified ? ` · ${c.verified} verified` : ' · unverified'}</span>
              <p className="text-slate-600 dark:text-slate-300">{c.crop} growers nearby: inspect your field for {c.threat} in the next 2–3 days.</p>
            </div>
          </div>
        ))}
      </Card>

      {isAuthenticated && mine.length > 0 && (
        <Card title="My reports">
          <table className="w-full text-xs"><tbody>{mine.map(r => (
            <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300">
              <td className="py-2">{r.observed_on}</td><td>{r.crop}</td><td>{r.threat}</td><td>{r.severity}</td><td>{r.status}</td>
              <td className="text-right"><button onClick={async () => { await db.deleteThreatReport(r.id); load(); }} aria-label="Delete"><Trash2 className="w-3.5 h-3.5 text-slate-400" /></button></td>
            </tr>))}</tbody></table>
        </Card>
      )}
    </div>
  );
}
