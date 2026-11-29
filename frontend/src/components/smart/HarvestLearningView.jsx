import React, { useMemo, useState } from 'react';
import { Sprout, Lightbulb, Trash2, Plus } from 'lucide-react';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { useApp } from '../../context/AppContext';
import { useRecords } from '../../services/useRecords';
import { harvestInsights, CROPS } from '../../services/smartEngine';
import { PageHero, Card, Field, Select, Input, Textarea, Btn, Stat, Empty, SyncNote, fmt } from './ui';

const PROBLEMS = ['Over-watering', 'Water shortage', 'Yellow Rust', 'Aphid', 'Blast', 'Late Blight', 'Hailstorm', 'Heavy rain', 'Heat wave', 'Low price', 'Labour shortage'];
const ADVICE = ['Sentinel threat alert', 'WaterWise irrigation', 'Disease scan', 'Input Guardian check', 'Mandi price tip', 'Sowing guide'];
const blank = { crop: 'Wheat', season: 'Rabi 2025-26', acres: 2, yieldQ: '', price: '', seed: '', fertilizer: '', pesticide: '', labour: '', irrigation: '', other: '', problems: [], helpful: [], recommended: '', action: '', improved: 'yes', lesson: '', share: false };

export default function HarvestLearningView() {
  const { toast } = useApp();
  const { records, add, remove, isCloud } = useRecords('harvest');
  const [f, setF] = useState(blank);
  const [open, setOpen] = useState(false);
  const { rows, lessons } = useMemo(() => harvestInsights(records), [records]);
  const toggle = (k, v) => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v] });

  const save = async (e) => {
    e.preventDefault();
    if (!f.yieldQ) { toast('Enter how much you harvested', 'error'); return; }
    try {
      const { crop, season, ...rest } = f;
      await add({ crop, title: season, amount: Number(f.yieldQ) * Number(f.price || 0), data: { season, ...rest } });
      toast('Season saved — CropShield will remember this / सीजन सहेजा गया', 'success');
      setF(blank); setOpen(false);
    } catch (err) { toast(`Could not save: ${err.message}`, 'error'); }
  };

  const totals = rows.reduce((a, r) => ({ cost: a.cost + r.cost, revenue: a.revenue + r.revenue, profit: a.profit + r.profit }), { cost: 0, revenue: 0, profit: 0 });
  const chart = [...rows].reverse().map(r => ({ name: `${r.crop} ${r.season}`, Cost: r.cost, Revenue: r.revenue, Profit: r.profit, 'Yield/acre': r.yieldPerAcre }));
  const num = (k, label) => <Field label={label}><Input type="number" min="0" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></Field>;

  return (
    <div className="space-y-6">
      <PageHero icon={Sprout} tone="emerald" tag="Learning from Every Harvest 🌱" title="Every harvest makes the next one better">
        After each season, answer a few questions. CropShield remembers what worked and what didn't, and reminds you next time you grow the same crop.
      </PageHero>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Seasons recorded" value={rows.length} />
        <Stat label="Total spend" value={fmt(totals.cost)} tone="rose" />
        <Stat label="Total revenue" value={fmt(totals.revenue)} tone="indigo" />
        <Stat label="Net profit" value={fmt(totals.profit)} tone={totals.profit >= 0 ? 'emerald' : 'rose'} />
      </div>

      <Card title="Lessons for your next crop" right={<Btn onClick={() => setOpen(!open)}><Plus className="w-3.5 h-3.5" />Record a harvest</Btn>}>
        {lessons.length === 0 ? <Empty>Record your first harvest to start getting personal lessons.</Empty> : (
          <ul className="space-y-2">{lessons.slice(0, 6).map((l, i) => <li key={i} className="flex gap-2 text-xs text-slate-700 dark:text-slate-300"><Lightbulb className="w-4 h-4 text-amber-500 shrink-0" /><span><b>{l.crop}:</b> {l.text}</span></li>)}</ul>
        )}
      </Card>

      {open && (
        <Card title="Post-harvest questions" right={<SyncNote isCloud={isCloud} />}>
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <Field label="Crop"><Select value={f.crop} onChange={e => setF({ ...f, crop: e.target.value })} options={CROPS} /></Field>
              <Field label="Season"><Input value={f.season} onChange={e => setF({ ...f, season: e.target.value })} /></Field>
              {num('acres', 'Acres')}{num('yieldQ', 'Harvest (quintals)')}
              {num('price', 'Selling price ₹/q')}{num('seed', 'Seed ₹')}{num('fertilizer', 'Fertilizer ₹')}{num('pesticide', 'Pesticide ₹')}
              {num('labour', 'Labour ₹')}{num('irrigation', 'Irrigation ₹')}{num('other', 'Other ₹')}
            </div>
            <div><span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Problems you faced</span>
              <div className="flex flex-wrap gap-1.5">{PROBLEMS.map(p => <button type="button" key={p} onClick={() => toggle('problems', p)} className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${f.problems.includes(p) ? 'bg-rose-600 text-white border-rose-600' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>{p}</button>)}</div></div>
            <div><span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Which CropShield advice helped?</span>
              <div className="flex flex-wrap gap-1.5">{ADVICE.map(p => <button type="button" key={p} onClick={() => toggle('helpful', p)} className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${f.helpful.includes(p) ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>{p}</button>)}</div></div>
            <div className="grid lg:grid-cols-3 gap-2">
              <Field label="What did the system recommend?"><Input value={f.recommended} onChange={e => setF({ ...f, recommended: e.target.value })} /></Field>
              <Field label="What did you actually do?"><Input value={f.action} onChange={e => setF({ ...f, action: e.target.value })} /></Field>
              <Field label="Did the crop improve?"><Select value={f.improved} onChange={e => setF({ ...f, improved: e.target.value })} options={['yes', 'partly', 'no']} /></Field>
            </div>
            <Field label="Your lesson for next time"><Textarea rows={2} value={f.lesson} placeholder="e.g. Check soil moisture before 2nd irrigation" onChange={e => setF({ ...f, lesson: e.target.value })} /></Field>
            <label className="flex gap-2 text-[11px] text-slate-600 dark:text-slate-300"><input type="checkbox" checked={f.share} onChange={e => setF({ ...f, share: e.target.checked })} />Allow my anonymised experience to help farmers in my region (after expert review).</label>
            <Btn type="submit" variant="success">Save season</Btn>
          </form>
        </Card>
      )}

      {chart.length > 0 && (
        <Card title="Season-by-season comparison">
          <div className="h-64"><ResponsiveContainer><ComposedChart data={chart}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis yAxisId="l" tick={{ fontSize: 10 }} /><YAxis yAxisId="r" orientation="right" tick={{ fontSize: 10 }} />
            <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar yAxisId="l" dataKey="Cost" fill="#f43f5e" radius={[4, 4, 0, 0]} /><Bar yAxisId="l" dataKey="Revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
            <Line yAxisId="l" dataKey="Profit" stroke="#10b981" strokeWidth={3} /><Line yAxisId="r" dataKey="Yield/acre" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 4" />
          </ComposedChart></ResponsiveContainer></div>
        </Card>
      )}

      <Card title="Harvest history">
        {rows.length === 0 ? <Empty>No seasons yet.</Empty> : (
          <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-left text-slate-500"><th className="py-2">Season</th><th>Crop</th><th>Yield/acre</th><th>Cost</th><th>Revenue</th><th>Profit</th><th>Problems</th><th /></tr></thead>
            <tbody>{rows.map(r => <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300"><td className="py-2">{r.season}</td><td>{r.crop}</td><td>{r.yieldPerAcre} q</td><td>{fmt(r.cost)}</td><td>{fmt(r.revenue)}</td><td className={r.profit >= 0 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>{fmt(r.profit)}</td><td>{r.problems.join(', ') || '—'}</td><td className="text-right"><button onClick={() => remove(r.id)} aria-label="Delete"><Trash2 className="w-3.5 h-3.5 text-slate-400" /></button></td></tr>)}</tbody></table></div>
        )}
      </Card>
    </div>
  );
}
