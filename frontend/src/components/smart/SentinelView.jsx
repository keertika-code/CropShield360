import React, { useMemo, useState } from 'react';
import { Radar, BellRing, Eye, Trash2, Info } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Cell } from 'recharts';
import { useApp } from '../../context/AppContext';
import { useRecords } from '../../services/useRecords';
import { assessThreats, threatTrend, CROPS, STAGES } from '../../services/smartEngine';
import { PageHero, Card, Field, Select, Input, Btn, Stat, LevelBadge, Empty, SyncNote } from './ui';

const barColor = (s) => (s >= 70 ? '#e11d48' : s >= 45 ? '#f59e0b' : s >= 25 ? '#0ea5e9' : '#10b981');

export default function SentinelView() {
  const { weatherAlert, farmLocation, toast, setIsSmsModalOpen, addAction } = useApp();
  const { records, add, remove, isCloud } = useRecords('sentinel');
  const [crop, setCrop] = useState('Wheat');
  const [stageIdx, setStageIdx] = useState(1);
  const [temp, setTemp] = useState(Math.round(weatherAlert?.temperatureC ?? 18));
  const [humidity, setHumidity] = useState(Math.round(weatherAlert?.humidityPercent ?? 82));
  const [rain, setRain] = useState(Math.round(weatherAlert?.expectedRainfallMm ?? 8));

  const input = { crop, stageIdx: Number(stageIdx), temp: Number(temp), humidity: Number(humidity), rain36: Number(rain) };
  const threats = useMemo(() => assessThreats(input), [crop, stageIdx, temp, humidity, rain]); // eslint-disable-line
  const trend = useMemo(() => threatTrend(input), [crop, stageIdx, temp, humidity, rain]); // eslint-disable-line
  const top = threats[0];

  const useLive = () => {
    setTemp(Math.round(weatherAlert?.temperatureC ?? temp));
    setHumidity(Math.round(weatherAlert?.humidityPercent ?? humidity));
    setRain(Math.round(weatherAlert?.expectedRainfallMm ?? rain));
    toast('Live weather loaded / लाइव मौसम लोड हुआ', 'success');
  };

  const save = async () => {
    try {
      await add({ crop, title: `${top.name} — ${top.level}`, data: { stage: STAGES[stageIdx], temp, humidity, rain, score: top.score, level: top.level, location: farmLocation?.name, threats: threats.slice(0, 3).map(t => ({ name: t.name, score: t.score })) } });
      toast('Threat forecast saved / खतरा पूर्वानुमान सहेजा गया', 'success');
    } catch (e) { toast(`Could not save: ${e.message}`, 'error'); }
  };
  const toPlanner = async (t) => {
    try { await addAction?.({ title: `Inspect ${crop} for ${t.name}`, urgency: t.score >= 70 ? 'High' : 'Medium', type: 'Scouting', tag: 'Sentinel', estimatedCost: 0 }); toast('Added to Today Action Planner', 'success'); }
    catch { toast('Open Today Action Planner to add this task', 'info'); }
  };

  return (
    <div className="space-y-6">
      <PageHero icon={Radar} tag="CropShield Sentinel · Predictive Threat Intelligence" title="Spot threats before symptoms appear">
        Crop × growth stage × local weather is matched against a pest & disease knowledge base to forecast <b>risk</b> — not to diagnose infection.
        <span className="block mt-1 text-amber-600 font-semibold">Risk forecast only. Confirm in the field or with AI Disease Detection before treating.</span>
      </PageHero>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card title="1. Your crop & conditions" right={<button onClick={useLive} className="text-[11px] font-bold text-indigo-600">Use live weather</button>}>
          <Field label="Crop"><Select value={crop} onChange={e => setCrop(e.target.value)} options={CROPS} /></Field>
          <Field label="Growth stage"><Select value={stageIdx} onChange={e => setStageIdx(Number(e.target.value))} options={STAGES.map((s, i) => ({ value: i, label: s }))} /></Field>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Temp °C"><Input type="number" value={temp} onChange={e => setTemp(e.target.value)} /></Field>
            <Field label="Humidity %"><Input type="number" value={humidity} onChange={e => setHumidity(e.target.value)} /></Field>
            <Field label="Rain 36h mm"><Input type="number" value={rain} onChange={e => setRain(e.target.value)} /></Field>
          </div>
          <p className="text-[11px] text-slate-500 flex gap-1"><Info className="w-3.5 h-3.5 shrink-0" />Location: {farmLocation?.name || '—'}</p>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={save}><BellRing className="w-3.5 h-3.5" />Save forecast</Btn>
            <Btn variant="ghost" onClick={() => setIsSmsModalOpen?.(true)}>SMS alert</Btn>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Top threat" value={top?.name || '—'} sub={top?.type} />
            <Stat label="Risk score" value={`${top?.score ?? 0}/100`} tone={top?.score >= 70 ? 'rose' : top?.score >= 45 ? 'amber' : 'emerald'} />
            <Stat label="Threats watched" value={threats.length} sub={crop} />
          </div>
          <Card title="Threat assessment">
            <div className="h-48">
              <ResponsiveContainer>
                <BarChart data={threats} layout="vertical" margin={{ left: 30 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="score" radius={[0, 6, 6, 0]}>{threats.map((t) => <Cell key={t.name} fill={barColor(t.score)} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {threats.map((t) => (
                <div key={t.name} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">{t.name} <span className="text-[10px] text-slate-500 font-semibold">({t.type})</span></span>
                    <LevelBadge level={t.level} />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{t.message}</p>
                  {t.drivers.length > 0 && <ul className="text-[11px] text-slate-500 list-disc pl-4">{t.drivers.map(d => <li key={d}>{d}</li>)}</ul>}
                  {t.score >= 45 && <button onClick={() => toPlanner(t)} className="text-[11px] font-bold text-indigo-600 inline-flex items-center gap-1"><Eye className="w-3 h-3" />Add inspection task</button>}
                </div>
              ))}
            </div>
          </Card>
          <Card title="7-day risk outlook">
            <div className="h-48">
              <ResponsiveContainer>
                <AreaChart data={trend}>
                  <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity={0.5} /><stop offset="100%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v, n, p) => [`${v} (${p.payload.threat})`, 'Risk']} />
                  <Area type="monotone" dataKey="risk" stroke="#6366f1" fill="url(#sg)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      <Card title="Saved forecasts & alert history" right={<SyncNote isCloud={isCloud} />}>
        {records.length === 0 ? <Empty>No saved forecasts yet.</Empty> : (
          <div className="overflow-x-auto"><table className="w-full text-xs">
            <thead><tr className="text-left text-slate-500"><th className="py-2">Date</th><th>Crop</th><th>Stage</th><th>Top threat</th><th>Score</th><th /></tr></thead>
            <tbody>{records.map(r => (
              <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <td className="py-2">{r.date}</td><td>{r.crop}</td><td>{r.data.stage}</td><td>{r.title}</td><td><LevelBadge level={r.data.level} /> {r.data.score}</td>
                <td className="text-right"><button onClick={() => remove(r.id)} aria-label="Delete"><Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-rose-600" /></button></td>
              </tr>))}</tbody>
          </table></div>
        )}
      </Card>
    </div>
  );
}
