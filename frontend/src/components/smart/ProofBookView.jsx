import React, { useMemo, useState } from 'react';
import { BookLock, Camera, Download, Trash2, Filter } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useRecords } from '../../services/useRecords';
import * as db from '../../services/db';
import { PageHero, Card, Field, Select, Input, Textarea, Btn, Stat, Empty, SyncNote, fmt, today } from './ui';

export const PROOF_TYPES = [
  { v: 'sowing', l: '🌱 Sowing photo', c: '#10b981' }, { v: 'growth', l: '🌿 Growth photo', c: '#22c55e' },
  { v: 'disease', l: '🦠 Disease photo', c: '#e11d48' }, { v: 'treatment', l: '💊 Treatment record', c: '#8b5cf6' },
  { v: 'weather', l: '⛈ Weather event', c: '#0ea5e9' }, { v: 'damage', l: '⚠ Damage record', c: '#f97316' },
  { v: 'fertilizer', l: '🧪 Fertilizer expense', c: '#a855f7' }, { v: 'irrigation', l: '💧 Irrigation', c: '#06b6d4' },
  { v: 'harvest', l: '🌾 Harvest photo', c: '#eab308' }, { v: 'receipt', l: '🧾 Sales receipt', c: '#64748b' },
  { v: 'insurance', l: '📄 Insurance document', c: '#334155' }
];
const typeOf = (v) => PROOF_TYPES.find(t => t.v === v) || PROOF_TYPES[0];

const fileToDataUrl = (file, max = 900) => new Promise((res, rej) => {
  const img = new Image(); const r = new FileReader();
  r.onload = () => { img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.75)); }; img.onerror = rej; img.src = r.result; };
  r.onerror = rej; r.readAsDataURL(file);
});

export default function ProofBookView() {
  const { crops, farmLocation, toast } = useApp();
  const { userId } = useAuth();
  const { records, add, remove, isCloud } = useRecords('proof');
  const cropNames = [...new Set([...(crops || []).map(c => c.name), 'Wheat', 'Rice', 'Mustard'])];
  const [form, setForm] = useState({ type: 'sowing', crop: cropNames[0], date: today(), title: '', notes: '', amount: '', geo: true });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [filterCrop, setFilterCrop] = useState('All');

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      let image = null, path = null;
      if (file) {
        const dataUrl = await fileToDataUrl(file);
        image = dataUrl;
        if (isCloud && userId) { try { const blob = await (await fetch(dataUrl)).blob(); path = await db.uploadFarmMedia(userId, blob, 'jpg'); } catch { /* keep inline copy */ } }
      }
      await add({ crop: form.crop, title: form.title || typeOf(form.type).l, date: form.date, amount: Number(form.amount) || 0,
        data: { type: form.type, notes: form.notes, image, path, geo: form.geo ? { lat: farmLocation?.lat, lng: farmLocation?.lng, place: farmLocation?.name } : null, capturedAt: new Date().toISOString() } });
      toast('Added to ProofBook / प्रमाण पुस्तिका में जोड़ा', 'success');
      setForm(f => ({ ...f, title: '', notes: '', amount: '' })); setFile(null);
    } catch (err) { toast(`Could not save: ${err.message}`, 'error'); } finally { setBusy(false); }
  };

  const shown = records.filter(r => filterCrop === 'All' || r.crop === filterCrop).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const pie = useMemo(() => { const m = {}; records.forEach(r => { m[r.data.type] = (m[r.data.type] || 0) + 1; }); return Object.entries(m).map(([k, v]) => ({ name: typeOf(k).l, value: v, color: typeOf(k).c })); }, [records]);
  const spent = records.reduce((a, r) => a + (Number(r.amount) || 0), 0);

  const downloadReport = () => {
    const rows = shown.map(r => `<tr><td>${r.date}</td><td>${r.crop}</td><td>${typeOf(r.data.type).l}</td><td>${r.title}</td><td>${r.data.notes || ''}</td><td>${r.amount ? fmt(r.amount) : ''}</td><td>${r.data.geo ? `${r.data.geo.place || ''} (${r.data.geo.lat}, ${r.data.geo.lng})` : '—'}</td><td>${r.data.image ? `<img src="${r.data.image}" width="140"/>` : r.data.path ? 'Cloud photo' : ''}</td></tr>`).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>CropShield ProofBook</title><style>body{font-family:system-ui;padding:24px}table{border-collapse:collapse;width:100%;font-size:12px}td,th{border:1px solid #ccc;padding:6px;vertical-align:top}th{background:#eef2ff}</style></head><body><h1>CropShield 360 — ProofBook Evidence Report</h1><p>Crop: ${filterCrop} · Generated ${new Date().toLocaleString('en-IN')} · ${shown.length} records · Expenses ${fmt(spent)}</p><table><thead><tr><th>Date</th><th>Crop</th><th>Type</th><th>Title</th><th>Notes</th><th>Amount</th><th>Location</th><th>Photo</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`;
    const w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); } else toast('Allow pop-ups to download the report', 'error');
  };

  return (
    <div className="space-y-6">
      <PageHero icon={BookLock} tone="emerald" tag="CropShield ProofBook · Digital evidence & crop history" title="Every photo, bill and event — in one timeline">
        A dated, location-tagged history of each crop. Use it for PMFBY insurance claims, loans, Damage Report, Recovery Doctor and Kheti Khata.
      </PageHero>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Records" value={records.length} />
        <Stat label="Photos" value={records.filter(r => r.data.image || r.data.path).length} tone="indigo" />
        <Stat label="Expenses logged" value={fmt(spent)} tone="rose" />
        <Stat label="Crops tracked" value={new Set(records.map(r => r.crop)).size} tone="emerald" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card title="Add evidence" right={<SyncNote isCloud={isCloud} />}>
          <form onSubmit={submit} className="space-y-3">
            <Field label="Type"><Select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} options={PROOF_TYPES.map(t => ({ value: t.v, label: t.l }))} /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Crop"><Select value={form.crop} onChange={e => setForm({ ...form, crop: e.target.value })} options={cropNames} /></Field>
              <Field label="Date"><Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></Field>
            </div>
            <Field label="Title"><Input value={form.title} maxLength={200} placeholder="e.g. First irrigation after sowing" onChange={e => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Notes"><Textarea rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></Field>
            <Field label="Amount ₹ (optional)"><Input type="number" min="0" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></Field>
            <Field label="Photo / document image"><input type="file" accept="image/*" capture="environment" onChange={e => setFile(e.target.files?.[0] || null)} className="text-xs" /></Field>
            <label className="flex gap-2 text-[11px] text-slate-600 dark:text-slate-300"><input type="checkbox" checked={form.geo} onChange={e => setForm({ ...form, geo: e.target.checked })} />Attach farm location ({farmLocation?.name})</label>
            <Btn type="submit" variant="success" disabled={busy}><Camera className="w-3.5 h-3.5" />{busy ? 'Saving…' : 'Save to ProofBook'}</Btn>
          </form>
        </Card>

        <Card className="lg:col-span-2" title="Crop timeline" right={
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <Select value={filterCrop} onChange={e => setFilterCrop(e.target.value)} options={['All', ...new Set(records.map(r => r.crop))]} className="!w-28" />
            <Btn variant="ghost" onClick={downloadReport} disabled={!shown.length}><Download className="w-3.5 h-3.5" />Evidence report</Btn>
          </div>}>
          {pie.length > 0 && (
            <div className="h-40"><ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" nameKey="name" innerRadius={35} outerRadius={60}>{pie.map(p => <Cell key={p.name} fill={p.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
          )}
          {shown.length === 0 ? <Empty>No evidence yet. Start with a sowing photo.</Empty> : (
            <ol className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-2 space-y-4">
              {shown.map(r => (
                <li key={r.id} className="ml-4">
                  <span className="absolute -left-[7px] w-3 h-3 rounded-full" style={{ background: typeOf(r.data.type).c }} />
                  <div className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex gap-3">
                    {r.data.image && <img src={r.data.image} alt={r.title} className="w-24 h-20 rounded-xl object-cover" />}
                    <div className="flex-1 text-xs space-y-0.5">
                      <div className="flex justify-between gap-2"><b className="text-slate-900 dark:text-white">{r.title}</b><button onClick={() => remove(r.id)} aria-label="Delete"><Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-rose-600" /></button></div>
                      <p className="text-slate-500">{r.date} · {r.crop} · {typeOf(r.data.type).l}{r.amount ? ` · ${fmt(r.amount)}` : ''}</p>
                      {r.data.notes && <p className="text-slate-600 dark:text-slate-300">{r.data.notes}</p>}
                      {r.data.geo && <p className="text-[10px] text-slate-400">📍 {r.data.geo.place} ({r.data.geo.lat}, {r.data.geo.lng})</p>}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
