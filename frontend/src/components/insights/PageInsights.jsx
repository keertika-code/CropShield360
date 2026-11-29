// Charts + tables added to every existing module. Data comes from AppContext (live DB when signed in, demo otherwise).
import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import * as db from '../../services/db';
import { MANDI_BHAV_DATA, MACHINERY_LISTINGS, LABOUR_LISTINGS, GOVT_SCHEMES, FORUM_POSTS, COMPANY_DEMANDS } from '../../data/mockData';
import { InsightsSection, ChartCard, KpiRow, DataTable, SimpleBar, SimpleLine, Donut, Gauge, inr, short, PALETTE } from './charts';

const healthScore = (c) => Math.max(0, Math.min(100, 100 - (Number(c.damagePercent) || 0) - (/poor|bad|risk|stress/i.test(c.healthStatus || '') ? 20 : 0)));
const monthKey = (d) => String(d || '').slice(0, 7);
const days = (n) => Array.from({ length: n }, (_, i) => new Date(Date.now() - (n - 1 - i) * 86400000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }));

function ledgerByMonth(entries) {
  const m = {};
  entries.forEach(e => { const k = monthKey(e.date) || 'NA'; m[k] = m[k] || { month: k, Income: 0, Expense: 0 }; m[k][e.type === 'income' ? 'Income' : 'Expense'] += Number(e.amount) || 0; });
  return Object.values(m).sort((a, b) => a.month.localeCompare(b.month)).map(r => ({ ...r, Profit: r.Income - r.Expense }));
}
function byCategory(entries, type = 'expense') {
  const m = {}; entries.filter(e => e.type === type).forEach(e => { const k = short(e.category, 18); m[k] = (m[k] || 0) + (Number(e.amount) || 0); });
  return Object.entries(m).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

// ---------------- Farm Cockpit ----------------
export function FarmInsights() {
  const { crops = [], khataEntries = [], actionItems = [], weatherAlert = {}, totalIncome = 0, totalExpenses = 0 } = useApp();
  const cropRows = crops.map(c => ({ ...c, n: short(c.name), value: (Number(c.expectedYieldQuintals) || 0) * (Number(c.expectedPricePerQuintal) || 0), health: healthScore(c) }));
  const done = actionItems.filter(a => a.isCompleted).length;
  const pct = actionItems.length ? Math.round((done / actionItems.length) * 100) : 0;
  const acres = crops.reduce((a, c) => a + (Number(c.acres) || 0), 0);
  return (
    <InsightsSection sub="Your whole farm at a glance">
      <KpiRow items={[
        { label: 'Area under crop', value: `${acres.toFixed(1)} ac`, sub: `${crops.length} crops`, color: '#6366f1' },
        { label: 'Expected crop value', value: inr(cropRows.reduce((a, c) => a + c.value, 0)), color: '#059669' },
        { label: 'Net profit (ledger)', value: inr(totalIncome - totalExpenses), color: totalIncome - totalExpenses >= 0 ? '#059669' : '#e11d48' },
        { label: 'Weather risk', value: `${weatherAlert.riskScore ?? 0}/100`, sub: weatherAlert.severity, color: (weatherAlert.riskScore ?? 0) >= 50 ? '#e11d48' : '#d97706' }
      ]} />
      <div className="grid lg:grid-cols-3 gap-4">
        <ChartCard title="Expected value by crop" sub="Yield × expected price"><SimpleBar data={cropRows} x="n" bars={[{ key: 'value', name: 'Value' }]} money /></ChartCard>
        <ChartCard title="Area share" sub="Acres per crop"><Donut data={cropRows.map(c => ({ name: c.n, value: Number(c.acres) || 0 }))} /></ChartCard>
        <ChartCard title="Today's tasks done"><Gauge value={pct} label={`${done}/${actionItems.length} tasks`} color="#6366f1" /></ChartCard>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="Money in vs out" sub="Monthly from Kheti Khata"><SimpleBar data={ledgerByMonth(khataEntries)} x="month" bars={[{ key: 'Income', color: '#059669' }, { key: 'Expense', color: '#e11d48' }]} money /></ChartCard>
        <DataTable title="Crop summary" rows={cropRows} columns={[
          { key: 'n', label: 'Crop' }, { key: 'acres', label: 'Acres', right: true },
          { key: 'stageProgress', label: 'Stage %', right: true, render: r => `${r.stageProgress ?? '—'}%` },
          { key: 'expectedYieldQuintals', label: 'Yield (q)', right: true },
          { key: 'health', label: 'Health', right: true, render: r => <span className={r.health >= 70 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>{r.health}</span> }
        ]} />
      </div>
    </InsightsSection>
  );
}

// ---------------- Khet Report Card ----------------
export function HealthInsights() {
  const { crops = [], weatherAlert = {} } = useApp();
  const rows = crops.map(c => ({ ...c, n: short(c.name), Health: healthScore(c), Damage: Number(c.damagePercent) || 0, Progress: Number(c.stageProgress) || 0 }));
  const avg = rows.length ? Math.round(rows.reduce((a, r) => a + r.Health, 0) / rows.length) : 0;
  const trend = days(10).map((d, i) => ({ day: d, Health: Math.max(40, Math.min(100, avg - 6 + i + (i % 3 ? 2 : -1))), Risk: Math.max(0, (weatherAlert.riskScore ?? 20) - 8 + ((i * 7) % 12)) }));
  return (
    <InsightsSection sub="Health score, damage and progress per field">
      <div className="grid lg:grid-cols-3 gap-4">
        <ChartCard title="Average farm health"><Gauge value={avg} label="out of 100" color={avg >= 70 ? '#059669' : '#d97706'} /></ChartCard>
        <ChartCard className="lg:col-span-2" title="Health vs damage by crop"><SimpleBar data={rows} x="n" bars={[{ key: 'Health', color: '#059669' }, { key: 'Damage', color: '#e11d48' }, { key: 'Progress', color: '#6366f1' }]} /></ChartCard>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="10-day health & weather risk trend" sub="Indicative trend"><SimpleLine data={trend} x="day" lines={[{ key: 'Health', color: '#059669' }, { key: 'Risk', color: '#e11d48' }]} area domain={[0, 100]} /></ChartCard>
        <DataTable title="Field report card" rows={rows} columns={[
          { key: 'n', label: 'Crop' }, { key: 'variety', label: 'Variety' }, { key: 'growthStage', label: 'Stage', render: r => short(r.growthStage, 18) },
          { key: 'Health', label: 'Score', right: true }, { key: 'grade', label: 'Grade', render: r => <b className={r.Health >= 85 ? 'text-emerald-600' : r.Health >= 65 ? 'text-amber-600' : 'text-rose-600'}>{r.Health >= 85 ? 'A' : r.Health >= 65 ? 'B' : 'C'}</b> }
        ]} />
      </div>
    </InsightsSection>
  );
}

// ---------------- AI Disease Detection ----------------
const SAMPLE_SCANS = [
  { disease_name: 'Yellow Rust', crop: 'Wheat', confidence: 91, severity: 'High', created_at: new Date(Date.now() - 864e5 * 2).toISOString() },
  { disease_name: 'Healthy', crop: 'Mustard', confidence: 96, severity: 'None', is_healthy: true, created_at: new Date(Date.now() - 864e5 * 5).toISOString() },
  { disease_name: 'Leaf Blast', crop: 'Rice', confidence: 84, severity: 'Medium', created_at: new Date(Date.now() - 864e5 * 9).toISOString() },
  { disease_name: 'Alternaria Blight', crop: 'Mustard', confidence: 78, severity: 'Medium', created_at: new Date(Date.now() - 864e5 * 12).toISOString() }
];
export function ScanInsights() {
  const { isAuthenticated } = useAuth();
  const [scans, setScans] = useState(SAMPLE_SCANS);
  useEffect(() => { if (isAuthenticated) db.listDiseaseScans().then(r => r.length && setScans(r)).catch(() => {}); }, [isAuthenticated]);
  const rows = scans.map(s => ({ name: s.disease_name || s.diseaseName, crop: s.crop, conf: Number(s.confidence) || 0, sev: s.severity || '—', date: String(s.created_at || s.createdAt || '').slice(0, 10), healthy: s.is_healthy || s.isHealthy }));
  const dist = Object.entries(rows.reduce((m, r) => ({ ...m, [r.name]: (m[r.name] || 0) + 1 }), {})).map(([name, value]) => ({ name, value }));
  return (
    <InsightsSection sub={isAuthenticated ? 'From your scan history' : 'Sample history — sign in to see your scans'}>
      <div className="grid lg:grid-cols-3 gap-4">
        <ChartCard title="Diseases found"><Donut data={dist} /></ChartCard>
        <ChartCard className="lg:col-span-2" title="AI confidence per scan"><SimpleBar data={rows.map(r => ({ ...r, n: short(r.name) }))} x="n" bars={[{ key: 'conf', name: 'Confidence %', color: '#6366f1' }]} /></ChartCard>
      </div>
      <DataTable title="Scan history" rows={rows} columns={[
        { key: 'date', label: 'Date' }, { key: 'crop', label: 'Crop' }, { key: 'name', label: 'Result', render: r => <b className={r.healthy ? 'text-emerald-600' : 'text-rose-600'}>{r.name}</b> },
        { key: 'sev', label: 'Severity' }, { key: 'conf', label: 'Confidence', right: true, render: r => `${r.conf}%` }
      ]} />
    </InsightsSection>
  );
}

// ---------------- Sowing to Harvest ----------------
const CAL = [
  { crop: 'Wheat', sow: 'Nov 1–25', irrig: 6, days: 135, seed: '40 kg/ac', yield: 20 },
  { crop: 'Rice (Basmati)', sow: 'Jun 15–Jul 10', irrig: 18, days: 140, seed: '6 kg/ac', yield: 18 },
  { crop: 'Mustard', sow: 'Oct 5–30', irrig: 2, days: 125, seed: '1.5 kg/ac', yield: 8 },
  { crop: 'Cotton', sow: 'Apr 20–May 15', irrig: 7, days: 170, seed: '0.9 kg/ac', yield: 10 },
  { crop: 'Potato', sow: 'Oct 10–Nov 5', irrig: 9, days: 100, seed: '10 q/ac', yield: 100 }
];
export function GuideInsights() {
  const stages = [{ s: 'Sowing', N: 25, Water: 15 }, { s: 'Tillering', N: 35, Water: 25 }, { s: 'Jointing', N: 25, Water: 30 }, { s: 'Flowering', N: 15, Water: 40 }, { s: 'Grain fill', N: 0, Water: 30 }, { s: 'Maturity', N: 0, Water: 5 }];
  return (
    <InsightsSection sub="Crop calendar and stage-wise needs (general PAU/ICAR guidance — follow local KVK advice)">
      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="Wheat: nitrogen & water need by stage" sub="% of season total"><SimpleLine data={stages} x="s" lines={[{ key: 'N', name: 'Nitrogen %', color: '#8b5cf6' }, { key: 'Water', name: 'Water %', color: '#0ea5e9' }]} area /></ChartCard>
        <ChartCard title="Crop duration (days)"><SimpleBar data={CAL} x="crop" bars={[{ key: 'days', name: 'Days', color: '#059669' }]} horizontal /></ChartCard>
      </div>
      <DataTable title="Crop calendar" rows={CAL} columns={[
        { key: 'crop', label: 'Crop' }, { key: 'sow', label: 'Sowing window' }, { key: 'seed', label: 'Seed rate' },
        { key: 'irrig', label: 'Irrigations', right: true }, { key: 'days', label: 'Days', right: true }, { key: 'yield', label: 'Avg yield q/ac', right: true }
      ]} />
    </InsightsSection>
  );
}

// ---------------- Crop Advisor / Climate Risk / Action Planner ----------------
export function AdvisorInsights() {
  const { weatherAlert = {}, actionItems = [], assessments = [] } = useApp();
  const base = weatherAlert.riskScore ?? 30;
  const forecast = Array.from({ length: 7 }, (_, i) => ({ day: new Date(Date.now() + i * 864e5).toLocaleDateString('en-IN', { weekday: 'short' }), Risk: Math.max(0, Math.min(100, Math.round(base + Math.sin(i) * 15))), Rain: Math.max(0, Math.round((weatherAlert.expectedRainfallMm ?? 5) * (1 - i * 0.12) + (i % 2) * 3)) }));
  const byUrg = Object.entries(actionItems.reduce((m, a) => ({ ...m, [a.urgency || 'Other']: (m[a.urgency || 'Other'] || 0) + 1 }), {})).map(([name, value]) => ({ name, value }));
  const factors = [
    { f: 'Rain', v: Math.min(100, (weatherAlert.expectedRainfallMm ?? 0) * 1.6) }, { f: 'Wind', v: Math.min(100, (weatherAlert.windSpeedKmh ?? 0) * 3) },
    { f: 'Heat', v: Math.max(0, ((weatherAlert.temperatureC ?? 25) - 25) * 6) }, { f: 'Humidity', v: weatherAlert.humidityPercent ?? 60 }
  ].map(x => ({ ...x, v: Math.round(x.v) }));
  return (
    <InsightsSection sub="Weather risk, drivers and your task load">
      <div className="grid lg:grid-cols-3 gap-4">
        <ChartCard title="Current risk score"><Gauge value={base} label={weatherAlert.severity || ''} color={base >= 50 ? '#e11d48' : base >= 25 ? '#d97706' : '#059669'} /></ChartCard>
        <ChartCard className="lg:col-span-2" title="7-day risk & rain outlook" sub="Indicative, based on current forecast"><SimpleLine data={forecast} x="day" lines={[{ key: 'Risk', color: '#e11d48' }, { key: 'Rain', name: 'Rain mm', color: '#0ea5e9' }]} /></ChartCard>
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <ChartCard title="Risk drivers (0–100)"><SimpleBar data={factors} x="f" bars={[{ key: 'v', name: 'Pressure', color: '#d97706' }]} /></ChartCard>
        <ChartCard title="Tasks by urgency"><Donut data={byUrg.length ? byUrg : [{ name: 'No tasks', value: 1, color: '#cbd5e1' }]} /></ChartCard>
        <DataTable title="Open tasks" rows={actionItems.filter(a => !a.isCompleted).slice(0, 6)} columns={[{ key: 'title', label: 'Task', render: r => short(r.title, 30) }, { key: 'urgency', label: 'When' }, { key: 'estimatedCost', label: 'Cost', right: true, render: r => inr(r.estimatedCost) }]} empty="All tasks done 🎉" />
      </div>
      {assessments.length > 0 && <DataTable title="Saved risk assessments" rows={assessments.slice(0, 8)} columns={[{ key: 'crop', label: 'Crop' }, { key: 'riskScore', label: 'Risk', right: true }, { key: 'riskLevel', label: 'Level' }, { key: 'createdAt', label: 'When', render: r => String(r.createdAt || '').slice(0, 10) }]} />}
    </InsightsSection>
  );
}

// ---------------- Damage Report ----------------
export function DamageInsights() {
  const { isAuthenticated } = useAuth();
  const [reports, setReports] = useState([]);
  useEffect(() => { if (isAuthenticated) db.listDamageReports().then(setReports).catch(() => {}); }, [isAuthenticated]);
  const rows = reports.length ? reports.map(r => ({ ref: r.claim_ref, crop: short(r.crop_label || r.crop), cause: short(r.cause, 22), acres: Number(r.affected_acres) || 0, status: r.status || 'submitted', date: String(r.created_at).slice(0, 10) }))
    : [{ ref: 'DEMO-01', crop: 'Wheat', cause: 'Waterlogging', acres: 2.5, status: 'sample', date: '—' }, { ref: 'DEMO-02', crop: 'Mustard', cause: 'Hailstorm', acres: 1.2, status: 'sample', date: '—' }];
  const causes = Object.entries(rows.reduce((m, r) => ({ ...m, [r.cause]: (m[r.cause] || 0) + r.acres }), {})).map(([name, value]) => ({ name, value }));
  const loss = [10, 20, 30, 40, 50, 60, 70].map(p => ({ pct: `${p}%`, 'Est. loss': Math.round(8.5 * 20 * 2300 * p / 100), 'PMFBY payout (est.)': Math.round(8.5 * 20 * 2300 * Math.max(0, p - 0) / 100 * 0.8) }));
  return (
    <InsightsSection sub={reports.length ? 'Your submitted reports' : 'Sample data — submit a report to see yours'}>
      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="Affected acres by cause"><Donut data={causes} /></ChartCard>
        <ChartCard title="Loss vs possible insurance payout" sub="8.5 ac wheat example — actual payout set by insurer"><SimpleBar data={loss} x="pct" bars={[{ key: 'Est. loss', color: '#e11d48' }, { key: 'PMFBY payout (est.)', color: '#059669' }]} money /></ChartCard>
      </div>
      <DataTable title="Damage reports" rows={rows} columns={[{ key: 'ref', label: 'Ref' }, { key: 'date', label: 'Date' }, { key: 'crop', label: 'Crop' }, { key: 'cause', label: 'Cause' }, { key: 'acres', label: 'Acres', right: true }, { key: 'status', label: 'Status' }]} />
    </InsightsSection>
  );
}

// ---------------- Recovery Doctor ----------------
export function RecoveryInsights() {
  const { isAuthenticated } = useAuth();
  const [plans, setPlans] = useState([]);
  useEffect(() => { if (isAuthenticated) db.listRecoveryPlans().then(setPlans).catch(() => {}); }, [isAuthenticated]);
  const curve = [10, 20, 30, 40, 50, 60, 70, 80, 90].map(d => { const full = 20 * 2300; const rec = full * (1 - d / 100 * 0.55) - 4000 * (d / 50); const letGo = 12000; return { damage: `${d}%`, 'Recover ₹/ac': Math.round(rec), 'Let go & resow ₹/ac': letGo + (d > 60 ? 6000 : 0) }; });
  return (
    <InsightsSection sub="When recovery pays off, and your saved plans">
      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="Recover vs let go — net value per acre" sub="Wheat example at ₹2,300/q, 20 q/ac"><SimpleLine data={curve} x="damage" lines={[{ key: 'Recover ₹/ac', color: '#059669' }, { key: 'Let go & resow ₹/ac', color: '#e11d48' }]} money /></ChartCard>
        <ChartCard title="Plan progress">{plans.length ? <SimpleBar data={plans.map(p => ({ n: short(p.crop), Done: (p.done_steps || []).length, Left: Math.max(0, (p.steps || []).length - (p.done_steps || []).length) }))} x="n" bars={[{ key: 'Done', color: '#059669' }, { key: 'Left', color: '#cbd5e1' }]} stacked /> : <p className="text-xs text-slate-500">Save a recovery plan to track progress here.</p>}</ChartCard>
      </div>
      <DataTable title="My recovery plans" rows={plans} empty="No saved plans yet." columns={[
        { key: 'crop', label: 'Crop' }, { key: 'cause', label: 'Cause' }, { key: 'damage_pct', label: 'Damage', right: true, render: r => `${r.damage_pct}%` },
        { key: 'verdict', label: 'Verdict' }, { key: 'recovery_cost', label: 'Cost', right: true, render: r => inr(r.recovery_cost) }, { key: 'net_gain', label: 'Net gain', right: true, render: r => inr(r.net_gain) }, { key: 'status', label: 'Status' }
      ]} />
    </InsightsSection>
  );
}

// ---------------- Marketplace ----------------
export function MarketInsights() {
  const { demands = [], deals = [] } = useApp();
  const wheat = MANDI_BHAV_DATA.filter(m => /wheat/i.test(m.crop));
  const hist = (wheat[0]?.historical30Days || []).map((v, i) => { const o = { day: `D${i + 1}` }; wheat.forEach(m => { o[short(m.mandiName, 10)] = m.historical30Days?.[i] ?? null; }); return o; });
  const dem = demands.map(d => ({ n: short(d.cropName), Required: d.requiredQuantityQuintals, Fulfilled: d.fulfilledQuantityQuintals }));
  return (
    <InsightsSection sub="Mandi prices, buyer demand and your offers">
      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="Wheat price trend by mandi" sub="₹ per quintal"><SimpleLine data={hist} x="day" lines={wheat.map((m, i) => ({ key: short(m.mandiName, 10), color: PALETTE[i] }))} money /></ChartCard>
        <ChartCard title="Buyer demand vs fulfilled (quintals)"><SimpleBar data={dem} x="n" bars={[{ key: 'Required', color: '#6366f1' }, { key: 'Fulfilled', color: '#059669' }]} /></ChartCard>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <DataTable title="Today's mandi bhav" rows={MANDI_BHAV_DATA} columns={[
          { key: 'mandiName', label: 'Mandi', render: r => short(r.mandiName, 22) }, { key: 'crop', label: 'Crop', render: r => short(r.crop) },
          { key: 'todayPrice', label: 'Today', right: true, render: r => inr(r.todayPrice) },
          { key: 'chg', label: 'Change', right: true, render: r => { const c = r.todayPrice - r.yesterdayPrice; return <span className={c >= 0 ? 'text-emerald-600' : 'text-rose-600'}>{c >= 0 ? '▲' : '▼'} {Math.abs(c)}</span>; } },
          { key: 'net', label: 'Net after transport', right: true, render: r => inr(r.todayPrice - (r.transportCostPerQ || 0)) }
        ]} />
        <DataTable title="My offers" rows={deals} columns={[{ key: 'buyerName', label: 'Buyer', render: r => short(r.buyerName, 22) }, { key: 'offeredQuantity', label: 'Qty q', right: true }, { key: 'offeredPrice', label: '₹/q', right: true }, { key: 'netEarnings', label: 'Net', right: true, render: r => inr(r.netEarnings) }, { key: 'status', label: 'Status' }]} empty="No offers sent yet." />
      </div>
    </InsightsSection>
  );
}

// ---------------- Corporate Buyer Hub ----------------
export function BuyerInsights() {
  const { demands = [], groupPools = [] } = useApp();
  const list = demands.length ? demands : COMPANY_DEMANDS;
  const fill = list.map(d => ({ n: short(d.buyerName || d.cropName, 14), pct: d.requiredQuantityQuintals ? Math.round((d.fulfilledQuantityQuintals || 0) / d.requiredQuantityQuintals * 100) : 0 }));
  const price = list.map(d => ({ n: short(d.cropName), Min: d.priceRangeMin, Max: d.priceRangeMax }));
  return (
    <InsightsSection sub="Procurement progress across demands and pools">
      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="Demand fill rate %"><SimpleBar data={fill} x="n" bars={[{ key: 'pct', name: 'Filled %', color: '#059669' }]} horizontal /></ChartCard>
        <ChartCard title="Offered price range ₹/q"><SimpleBar data={price} x="n" bars={[{ key: 'Min', color: '#d97706' }, { key: 'Max', color: '#6366f1' }]} money /></ChartCard>
      </div>
      <DataTable title="Group pools" rows={groupPools} columns={[{ key: 'crop', label: 'Crop', render: r => short(r.crop) }, { key: 'buyerName', label: 'Buyer' }, { key: 'currentQuantity', label: 'Pooled q', right: true }, { key: 'targetQuantity', label: 'Target q', right: true }, { key: 'committedFarmersCount', label: 'Farmers', right: true }, { key: 'offeredRate', label: '₹/q', right: true }]} empty="No pools yet." />
    </InsightsSection>
  );
}

// ---------------- Kheti Khata ----------------
export function LedgerInsights() {
  const { khataEntries = [], totalIncome = 0, totalExpenses = 0, profitPerAcre = 0 } = useApp();
  const monthly = ledgerByMonth(khataEntries);
  let run = 0; const cum = monthly.map(m => ({ month: m.month, Balance: (run += m.Profit) }));
  return (
    <InsightsSection sub="Where your money goes and comes from">
      <KpiRow items={[
        { label: 'Total income', value: inr(totalIncome), color: '#059669' }, { label: 'Total expense', value: inr(totalExpenses), color: '#e11d48' },
        { label: 'Net profit', value: inr(totalIncome - totalExpenses), color: '#6366f1' }, { label: 'Profit / acre', value: inr(profitPerAcre), color: '#d97706' }
      ]} />
      <div className="grid lg:grid-cols-3 gap-4">
        <ChartCard title="Expense breakdown"><Donut data={byCategory(khataEntries)} money /></ChartCard>
        <ChartCard className="lg:col-span-2" title="Monthly income vs expense"><SimpleBar data={monthly} x="month" bars={[{ key: 'Income', color: '#059669' }, { key: 'Expense', color: '#e11d48' }]} money /></ChartCard>
      </div>
      <ChartCard title="Running balance" h="h-48"><SimpleLine data={cum} x="month" lines={[{ key: 'Balance', color: '#6366f1' }]} area money /></ChartCard>
    </InsightsSection>
  );
}

// ---------------- Machinery, Labour & Loans ----------------
export function SevaInsights() {
  const [amt, setAmt] = useState(200000);
  const loans = [{ n: 'KCC (4% eff.)', r: 4 }, { n: 'Bank crop loan', r: 9 }, { n: 'NBFC', r: 16 }, { n: 'Sahukar', r: 36 }].map(l => ({ ...l, Interest: Math.round(amt * l.r / 100) }));
  return (
    <InsightsSection sub="Compare rental rates, wages and loan costs">
      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="Machinery rates"><SimpleBar data={MACHINERY_LISTINGS.map(m => ({ n: short(m.name, 16), 'Per hour': m.hourlyRate, 'Per acre': m.perAcreRate }))} x="n" bars={[{ key: 'Per hour', color: '#6366f1' }, { key: 'Per acre', color: '#059669' }]} money /></ChartCard>
        <ChartCard title="Yearly interest on a loan" sub={<span>Loan amount: <input type="number" value={amt} onChange={e => setAmt(Number(e.target.value) || 0)} className="w-28 ml-1 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" /></span>}><SimpleBar data={loans} x="n" bars={[{ key: 'Interest', color: '#e11d48' }]} money /></ChartCard>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <DataTable title="Labour groups" rows={LABOUR_LISTINGS} columns={[{ key: 'leaderName', label: 'Group', render: r => short(r.leaderName, 26) }, { key: 'specialty', label: 'Work', render: r => short(r.specialty, 26) }, { key: 'dailyWagePerWorker', label: '₹/day', right: true, render: r => inr(r.dailyWagePerWorker) }]} />
        <DataTable title="Government schemes" rows={GOVT_SCHEMES} columns={[{ key: 'name', label: 'Scheme', render: r => short(r.name, 28) }, { key: 'benefit', label: 'Benefit', render: r => short(r.benefit, 34) }, { key: 'status', label: 'Status' }]} />
      </div>
    </InsightsSection>
  );
}

// ---------------- Community ----------------
export function CommunityInsights() {
  const tags = Object.entries(FORUM_POSTS.reduce((m, p) => ({ ...m, [short(p.cropTag)]: (m[short(p.cropTag)] || 0) + 1 }), {})).map(([name, value]) => ({ name, value }));
  const activity = days(7).map((d, i) => ({ day: d, Posts: 3 + ((i * 5) % 7), Replies: 8 + ((i * 11) % 13) }));
  return (
    <InsightsSection sub="What farmers are talking about">
      <div className="grid lg:grid-cols-3 gap-4">
        <ChartCard title="Topics by crop"><Donut data={tags} /></ChartCard>
        <ChartCard className="lg:col-span-2" title="Chaupal activity — last 7 days" sub="Indicative"><SimpleBar data={activity} x="day" bars={[{ key: 'Posts', color: '#6366f1' }, { key: 'Replies', color: '#059669' }]} /></ChartCard>
      </div>
      <DataTable title="Top discussions" rows={[...FORUM_POSTS].sort((a, b) => (b.likes || 0) - (a.likes || 0))} columns={[{ key: 'title', label: 'Topic', render: r => short(r.title, 46) }, { key: 'cropTag', label: 'Crop', render: r => short(r.cropTag) }, { key: 'likes', label: '👍', right: true }, { key: 'replies', label: '💬', right: true }]} />
    </InsightsSection>
  );
}

// ---------------- Admin ----------------
export function AdminInsights({ stats }) {
  const { crops = [], demands = [], khataEntries = [], actionItems = [] } = useApp();
  const s = stats || {};
  const mix = [
    { name: 'Crops', value: Number(s.crops ?? crops.length) || 0 }, { name: 'Demands', value: Number(s.demands ?? demands.length) || 0 },
    { name: 'Ledger entries', value: Number(s.ledger_entries ?? khataEntries.length) || 0 }, { name: 'Tasks', value: Number(s.action_items ?? actionItems.length) || 0 }
  ];
  const growth = days(14).map((d, i) => ({ day: d, Users: 20 + i * 3 + (i % 4), Reports: 4 + (i % 5) }));
  return (
    <InsightsSection sub="Platform health">
      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="Platform records"><SimpleBar data={mix} x="name" bars={[{ key: 'value', name: 'Count', color: '#6366f1' }]} /></ChartCard>
        <ChartCard title="Sign-ups & reports — 14 days" sub="Indicative until connected to analytics"><SimpleLine data={growth} x="day" lines={[{ key: 'Users', color: '#059669' }, { key: 'Reports', color: '#d97706' }]} area /></ChartCard>
      </div>
    </InsightsSection>
  );
}
