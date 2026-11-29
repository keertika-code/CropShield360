import React, { useMemo, useState } from 'react';
import { Droplets, Save, Trash2 } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, BarChart, Bar } from 'recharts';
import { useApp } from '../../context/AppContext';
import { useRecords } from '../../services/useRecords';
import { planIrrigation, CROPS, STAGES, SOILS, METHODS } from '../../services/smartEngine';
import { PageHero, Card, Field, Select, Input, Btn, Stat, LevelBadge, Empty, SyncNote, fmt, today } from './ui';

export default function WaterWiseView() {
  const { weatherAlert, toast, addKhataEntry } = useApp();
  const { records, add, remove, isCloud } = useRecords('irrigation');
  const [p, setP] = useState({ crop: 'Wheat', stageIdx: 2, soil: 'Loam', moisturePct: 50, method: 'Furrow', acres: 2, costPerHour: 60, pumpLph: 30000, water: 'Canal + tubewell' });
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });
  const wx = { rain36: Number(weatherAlert?.expectedRainfallMm ?? 0), temp: Number(weatherAlert?.temperatureC ?? 28), humidity: Number(weatherAlert?.humidityPercent ?? 60) };
  const plan = useMemo(() => planIrrigation({ ...p, stageIdx: Number(p.stageIdx), moisturePct: Number(p.moisturePct), pumpLph: Number(p.pumpLph), ...wx }), [p, wx.rain36, wx.temp, wx.humidity]); // eslint-disable-line

  const logIrrigation = async () => {
    try {
      await add({ crop: p.crop, title: `${p.method} irrigation`, amount: plan.cost, data: { mm: plan.grossRange[1], litres: plan.litres, hours: plan.hours, stage: STAGES[p.stageIdx], method: p.method, acres: p.acres } });
      if (plan.cost > 0) await addKhataEntry?.({ type: 'expense', category: 'Irrigation', amount: plan.cost, description: `${p.crop} ${p.method} irrigation · ${plan.hours} h pump` });
      toast('Irrigation logged & cost added to Kheti Khata', 'success');
    } catch (e) { toast(`Could not save: ${e.message}`, 'error'); }
  };

  const monthly = useMemo(() => { const m = {}; records.forEach(r => { const k = String(r.date).slice(0, 7); m[k] = m[k] || { month: k, cost: 0, litres: 0 }; m[k].cost += r.amount; m[k].litres += Number(r.data.litres) || 0; }); return Object.values(m).sort((a, b) => a.month.localeCompare(b.month)); }, [records]);

  return (
    <div className="space-y-6">
      <PageHero icon={Droplets} tone="sky" tag="CropShield WaterWise · Irrigation planner" title="Irrigate the right amount, at the right time">
        Uses crop stage, soil, measured moisture, live rain forecast and your irrigation method to estimate the water need (FAO-56 crop-coefficient method) — and what it will cost.
      </PageHero>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Irrigate now?" value={plan.needed ? 'Yes, soon' : 'Not needed'} tone={plan.needed ? 'amber' : 'emerald'} />
        <Stat label="Water stress" value={<LevelBadge level={plan.stress} />} sub={`~${plan.daysToStress} day(s) to stress`} />
        <Stat label="Water to apply" value={`${plan.grossRange[0]}–${plan.grossRange[1]} mm`} sub={`${(plan.litres / 1000).toFixed(0)} kL total`} tone="indigo" />
        <Stat label="Estimated cost" value={fmt(plan.cost)} sub={`${plan.hours} pump hours`} tone="rose" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card title="Field inputs" right={<SyncNote isCloud={isCloud} />}>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Crop"><Select value={p.crop} onChange={set('crop')} options={CROPS} /></Field>
            <Field label="Stage"><Select value={p.stageIdx} onChange={set('stageIdx')} options={STAGES.map((s, i) => ({ value: i, label: s }))} /></Field>
            <Field label="Soil"><Select value={p.soil} onChange={set('soil')} options={Object.entries(SOILS).map(([k, v]) => ({ value: k, label: v.label }))} /></Field>
            <Field label="Method"><Select value={p.method} onChange={set('method')} options={Object.keys(METHODS)} /></Field>
            <Field label="Soil moisture %"><Input type="number" min="0" max="100" value={p.moisturePct} onChange={set('moisturePct')} /></Field>
            <Field label="Acres"><Input type="number" min="0.1" step="0.1" value={p.acres} onChange={set('acres')} /></Field>
            <Field label="Pump L/hour"><Input type="number" value={p.pumpLph} onChange={set('pumpLph')} /></Field>
            <Field label="Cost ₹/hour"><Input type="number" value={p.costPerHour} onChange={set('costPerHour')} /></Field>
          </div>
          <Field label="Water availability"><Select value={p.water} onChange={set('water')} options={['Canal + tubewell', 'Tubewell only', 'Canal (rotational)', 'Rainfed / scarce']} /></Field>
          <p className="text-[11px] text-slate-500">Weather now: {wx.temp}°C · {wx.humidity}% RH · {wx.rain36} mm rain next 36h</p>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card title="Recommendation">
            <p className="text-sm font-bold text-slate-900 dark:text-white">{plan.advice}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div><span className="text-slate-500 block">Reference ET₀</span><b>{plan.et0} mm/day</b></div>
              <div><span className="text-slate-500 block">Crop use (ETc)</span><b>{plan.etc} mm/day</b></div>
              <div><span className="text-slate-500 block">Root-zone water</span><b>{plan.taw} mm</b></div>
              <div><span className="text-slate-500 block">Best time</span><b>{plan.inspectAt}</b></div>
            </div>
            {p.water === 'Rainfed / scarce' && <p className="text-xs text-amber-600">Water is scarce: prioritise the flowering stage, use mulching and alternate-furrow irrigation.</p>}
            <Btn onClick={logIrrigation}><Save className="w-3.5 h-3.5" />I irrigated — log it</Btn>
          </Card>
          <Card title="7-day soil moisture forecast (no irrigation)">
            <div className="h-52"><ResponsiveContainer><LineChart data={plan.schedule}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="day" tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} /><Tooltip />
              <ReferenceLine y={45} stroke="#e11d48" strokeDasharray="4 4" label={{ value: 'Stress line', fontSize: 10, fill: '#e11d48' }} />
              <Line type="monotone" dataKey="moisture" stroke="#0ea5e9" strokeWidth={3} dot />
            </LineChart></ResponsiveContainer></div>
          </Card>
        </div>
      </div>

      <Card title="Irrigation history & spend">
        {monthly.length > 0 && <div className="h-44"><ResponsiveContainer><BarChart data={monthly}><XAxis dataKey="month" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip formatter={(v) => fmt(v)} /><Bar dataKey="cost" fill="#0ea5e9" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>}
        {records.length === 0 ? <Empty>No irrigation logged yet.</Empty> : (
          <table className="w-full text-xs"><thead><tr className="text-left text-slate-500"><th className="py-2">Date</th><th>Crop</th><th>Method</th><th>Water</th><th>Pump h</th><th>Cost</th><th /></tr></thead>
            <tbody>{records.map(r => <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300"><td className="py-2">{r.date}</td><td>{r.crop}</td><td>{r.data.method}</td><td>{r.data.mm} mm</td><td>{r.data.hours}</td><td>{fmt(r.amount)}</td><td className="text-right"><button onClick={() => remove(r.id)} aria-label="Delete"><Trash2 className="w-3.5 h-3.5 text-slate-400" /></button></td></tr>)}</tbody></table>
        )}
      </Card>
    </div>
  );
}
