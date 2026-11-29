import React, { useState } from 'react';
import { FlaskConical, ScanLine, ShieldCheck, AlertOctagon, Trash2, CalendarClock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useRecords } from '../../services/useRecords';
import { checkProduct, PRODUCT_DB, CROPS } from '../../services/smartEngine';
import { PageHero, Card, Field, Select, Input, Btn, Stat, LevelBadge, Empty, SyncNote, fmt, today } from './ui';

export default function InputGuardianView() {
  const { toast, addKhataEntry } = useApp();
  const { records, add, update, remove, isCloud } = useRecords('input');
  const [f, setF] = useState({ name: '', crop: 'Wheat', batch: '', expiry: '', price: '', qty: '', seller: '' });
  const [labelImg, setLabelImg] = useState(null);
  const result = f.name ? checkProduct(f) : null;

  const scanLabel = async (file) => {
    if (!file) return;
    setLabelImg(URL.createObjectURL(file));
    // OCR hook: plug your OCR / vision API here (e.g. backend /api/ai/diagnose with a label prompt).
    toast('Label photo attached. Type the product name exactly as printed on the label.', 'info');
  };

  const save = async () => {
    if (!result) return;
    try {
      await add({ crop: f.crop, title: f.name, amount: Number(f.price) || 0,
        data: { batch: f.batch, expiry: f.expiry, qty: f.qty, seller: f.seller, status: result.status, group: result.match?.group, phi: result.match?.phi ?? null, ppe: result.match?.ppe, applications: [] } });
      if (Number(f.price) > 0) await addKhataEntry?.({ type: 'expense', category: result.match?.group?.startsWith('Fert') ? 'Fertilizer' : 'Pesticide', amount: Number(f.price), description: `${f.name} (batch ${f.batch || '—'})` });
      toast('Product saved to your input register', 'success');
      setF({ ...f, name: '', batch: '', expiry: '', price: '', qty: '', seller: '' }); setLabelImg(null);
    } catch (e) { toast(`Could not save: ${e.message}`, 'error'); }
  };

  const logApplication = async (r) => {
    const apps = [...(r.data.applications || []), { date: today() }];
    await update(r.id, { data: { ...r.data, applications: apps } });
    toast(r.data.phi ? `Application logged. Do not harvest for ${r.data.phi} days.` : 'Application logged', 'success');
  };

  const now = Date.now();
  const expiring = records.filter(r => r.data.expiry && (new Date(r.data.expiry) - now) / 86400000 < 60);
  const phiActive = records.map(r => {
    const last = (r.data.applications || []).slice(-1)[0];
    if (!last || !r.data.phi) return null;
    const safe = new Date(new Date(last.date).getTime() + r.data.phi * 86400000);
    return safe > now ? { r, safe } : null;
  }).filter(Boolean);

  return (
    <div className="space-y-6">
      <PageHero icon={FlaskConical} tone="amber" tag="Input Guardian · Fertilizer & pesticide safety" title="Check before you spray">
        Verify a product against a reference list of registered and banned actives, check expiry and crop suitability, and track batch, receipts and pre-harvest intervals.
        <span className="block mt-1 text-rose-600 font-semibold">CropShield never suggests a dose. Always follow the dose printed on the product label / CIB&RC approval.</span>
      </PageHero>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Products registered" value={records.length} />
        <Stat label="Unsafe / flagged" value={records.filter(r => r.data.status !== 'OK').length} tone="rose" />
        <Stat label="Expiring < 60 days" value={expiring.length} tone="amber" />
        <Stat label="Input spend" value={fmt(records.reduce((a, r) => a + r.amount, 0))} tone="indigo" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card title="1. Scan / enter product label" right={<SyncNote isCloud={isCloud} />}>
          <Field label="Label photo"><input type="file" accept="image/*" capture="environment" onChange={e => scanLabel(e.target.files?.[0])} className="text-xs" /></Field>
          {labelImg && <img src={labelImg} alt="Label" className="h-28 rounded-xl object-cover border" />}
          <Field label="Product name (as printed)">
            <Input list="ig-products" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="e.g. Mancozeb 75% WP" />
            <datalist id="ig-products">{PRODUCT_DB.map(p => <option key={p.name} value={p.name} />)}</datalist>
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="For crop"><Select value={f.crop} onChange={e => setF({ ...f, crop: e.target.value })} options={CROPS} /></Field>
            <Field label="Batch no."><Input value={f.batch} onChange={e => setF({ ...f, batch: e.target.value })} /></Field>
            <Field label="Expiry date"><Input type="date" value={f.expiry} onChange={e => setF({ ...f, expiry: e.target.value })} /></Field>
            <Field label="Quantity"><Input value={f.qty} placeholder="e.g. 1 kg" onChange={e => setF({ ...f, qty: e.target.value })} /></Field>
            <Field label="Price paid ₹"><Input type="number" min="0" value={f.price} onChange={e => setF({ ...f, price: e.target.value })} /></Field>
            <Field label="Seller / shop"><Input value={f.seller} onChange={e => setF({ ...f, seller: e.target.value })} /></Field>
          </div>
        </Card>

        <Card title="2. Safety verdict">
          {!result ? <Empty><ScanLine className="w-6 h-6 mx-auto mb-2 text-slate-400" />Enter a product name to check it.</Empty> : (
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2">{result.status === 'OK' ? <ShieldCheck className="w-6 h-6 text-emerald-600" /> : <AlertOctagon className={`w-6 h-6 ${result.status === 'UNSAFE' ? 'text-rose-600' : 'text-amber-500'}`} />}<LevelBadge level={result.status} /></div>
              {result.match && (
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex justify-between"><span className="text-slate-500">Matched</span><b className="text-slate-900 dark:text-white">{result.match.name}</b></div>
                  <div className="flex justify-between"><span className="text-slate-500">Group</span><b>{result.match.group}</b></div>
                  <div className="flex justify-between"><span className="text-slate-500">Label crops</span><b>{result.match.crops.join(', ') || '—'}</b></div>
                  {!result.match.banned && <div className="flex justify-between"><span className="text-slate-500">Typical pre-harvest interval</span><b>{result.match.phi} days (confirm on label)</b></div>}
                  <div className="flex justify-between"><span className="text-slate-500">Protective equipment</span><b>{result.match.ppe}</b></div>
                </div>
              )}
              <ul className="space-y-1.5">{result.flags.map((fl, i) => <li key={i} className={`p-2 rounded-xl ${fl.level === 'danger' ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300'}`}>{fl.text}</li>)}</ul>
              <p className="text-[11px] text-slate-500">Never mix products unless the label allows it. Spray when wind &lt; 12 km/h, not before rain.</p>
              <Btn onClick={save} disabled={result.match?.banned}>Save to input register</Btn>
            </div>
          )}
        </Card>
      </div>

      {(phiActive.length > 0 || expiring.length > 0) && (
        <Card title="Reminders">
          {phiActive.map(({ r, safe }) => <p key={r.id} className="text-xs text-rose-600 flex gap-1"><CalendarClock className="w-3.5 h-3.5" />{r.title} on {r.crop}: do not harvest before {safe.toLocaleDateString('en-IN')}.</p>)}
          {expiring.map(r => <p key={r.id} className="text-xs text-amber-600 flex gap-1"><CalendarClock className="w-3.5 h-3.5" />{r.title} expires {r.data.expiry}.</p>)}
        </Card>
      )}

      <Card title="Input register & application history">
        {records.length === 0 ? <Empty>No products saved yet.</Empty> : (
          <div className="overflow-x-auto"><table className="w-full text-xs">
            <thead><tr className="text-left text-slate-500"><th className="py-2">Product</th><th>Crop</th><th>Batch</th><th>Expiry</th><th>Price</th><th>Status</th><th>Applied</th><th /></tr></thead>
            <tbody>{records.map(r => (
              <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <td className="py-2 font-bold">{r.title}</td><td>{r.crop}</td><td>{r.data.batch || '—'}</td><td>{r.data.expiry || '—'}</td><td>{fmt(r.amount)}</td><td><LevelBadge level={r.data.status} /></td>
                <td>{(r.data.applications || []).length}× <button onClick={() => logApplication(r)} className="ml-1 text-indigo-600 font-bold">+ Log spray</button></td>
                <td className="text-right"><button onClick={() => remove(r.id)} aria-label="Delete"><Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-rose-600" /></button></td>
              </tr>))}</tbody>
          </table></div>
        )}
      </Card>
    </div>
  );
}
