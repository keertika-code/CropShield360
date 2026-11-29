import React, { useMemo, useState, useEffect } from 'react';
import { AdvisorInsights } from './insights/PageInsights';
import { ShieldCheck, CloudRain, ListChecks, Scale, Info, Copy, CheckCircle2, Circle, AlertTriangle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { CROPS, HAZARDS, PRESETS, assessRisk, planActions, assessRecovery } from '../services/cropEngine';

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const LEVEL_STYLE = {
  LOW: 'text-emerald-700 bg-emerald-50 border-emerald-200', MODERATE: 'text-amber-700 bg-amber-50 border-amber-200',
  HIGH: 'text-orange-700 bg-orange-50 border-orange-200', SEVERE: 'text-rose-700 bg-rose-50 border-rose-200'
};
const BAR = { LOW: '#16a34a', MODERATE: '#d97706', HIGH: '#ea580c', SEVERE: '#e11d48' };
const levelOf = (s) => (s >= 75 ? 'SEVERE' : s >= 50 ? 'HIGH' : s >= 25 ? 'MODERATE' : 'LOW');

function Seg({ value, onChange, options }) {
  return (
    <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1 flex-wrap">
      {options.map(([v, label]) => (
        <button key={v} type="button" onClick={() => onChange(v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${value === v ? 'bg-white text-indigo-700 shadow' : 'text-slate-600 hover:text-slate-900'}`}>{label}</button>
      ))}
    </div>
  );
}

export default function CropAdvisorView({ initialStep = 1 }) {
  const { weatherAlert, farmLocation, toast } = useApp();
  const { lang } = useLanguage();
  const hi = lang === 'hi';

  const [step, setStep] = useState(initialStep);
  useEffect(() => { setStep(initialStep); }, [initialStep]);
  const { assessments: history, saveAssessment: persistAssessment } = useApp();
  const [crop, setCrop] = useState('wheat');
  const [stageIdx, setStageIdx] = useState(3);
  const [acres, setAcres] = useState(5);
  const [field, setField] = useState({ soil: 'normal', drainage: 'normal', irrigation: 'yes' });
  const [preset, setPreset] = useState('live');
  const live = { rain: weatherAlert.expectedRainfallMm || 0, wind: weatherAlert.windSpeedKmh || 0, temp: weatherAlert.temperatureC || 25, humidity: weatherAlert.humidityPercent || 60 };
  const [custom, setCustom] = useState(live);
  const weather = preset === 'live' ? live : custom;
  const [done, setDone] = useState(() => { try { return JSON.parse(localStorage.getItem('cs360_adv_done')) || {}; } catch { return {}; } });
  const [damage, setDamage] = useState(40);
  const [cause, setCause] = useState('flood');

  useEffect(() => { localStorage.setItem('cs360_adv_done', JSON.stringify(done)); }, [done]);
  useEffect(() => { setStageIdx(i => Math.min(i, CROPS[crop].stages.length - 1)); }, [crop]);
  const pickPreset = (k) => { setPreset(k); if (k !== 'live') setCustom({ rain: PRESETS[k].rain, wind: PRESETS[k].wind, temp: PRESETS[k].temp, humidity: PRESETS[k].humidity }); };

  const risk = useMemo(() => assessRisk({ crop, stageIdx, weather, field }), [crop, stageIdx, weather, field]);
  const actions = useMemo(() => planActions(risk, crop, acres), [risk, crop, acres]);
  const recovery = useMemo(() => assessRecovery({ crop, stageIdx, damagePct: damage, acres, cause }), [crop, stageIdx, damage, acres, cause]);
  const topHazard = Object.keys(risk.scores).sort((a, b) => risk.scores[b] - risk.scores[a])[0];
  useEffect(() => { setCause(topHazard); }, [topHazard]);

  const c = CROPS[crop];
  const saveAssessment = () => persistAssessment({ crop, stage: risk.stageName, acres, riskScore: risk.overall, riskLevel: risk.level, hazards: risk.scores, source: preset });
  const doneCount = actions.filter(a => done[`${crop}:${a.t}`]).length;
  const copyPlan = async () => {
    const txt = [`CropShield 360 — ${c.en} (${risk.stageName}), ${acres} acres, ${farmLocation.name}`, `Risk: ${risk.level} (${risk.overall}/100)`, '', ...actions.map((a, i) => `${i + 1}. [${a.urg}] ${a.t} (est. ${inr(a.estCost)})`), '', 'Decision support only — confirm with your KVK / agriculture officer.'].join('\n');
    try { await navigator.clipboard.writeText(txt); toast('Plan copied — paste in WhatsApp/SMS / प्लान कॉपी हुआ', 'success'); } catch { toast('Could not copy on this browser', 'error'); }
  };

  const steps = [
    { id: 1, icon: CloudRain, tag: hi ? 'पहले' : 'BEFORE', title: 'ClimateRisk AI' },
    { id: 2, icon: ListChecks, tag: hi ? 'रोकथाम' : 'PREVENT', title: 'ActionPlanner' },
    { id: 3, icon: Scale, tag: hi ? 'बाद में' : 'AFTER', title: 'HarvestRecovery' }
  ];

  return (
    <div className="space-y-6">
      <div className="hero-navy-card">
        <div className="flex items-center gap-2 mb-3"><ShieldCheck className="w-5 h-5" /><span className="text-xs font-extrabold tracking-widest uppercase">CropShield 360 · {hi ? 'फसल सलाहकार' : 'Crop Advisor'}</span></div>
        <h1 className="text-3xl md:text-4xl font-extrabold">{hi ? 'तूफ़ान से पहले। नुकसान के बाद भी।' : 'Before the Storm. Beyond the Loss.'}</h1>
        <p className="mt-3 text-sm">{hi ? 'अपनी फसल, अवस्था और खेत की स्थिति चुनें — जोखिम, प्राथमिकता वाले काम और नुकसान के बाद के विकल्प एक ही जगह।' : 'Pick your crop, growth stage and field conditions — get risk, a prioritised action plan and recovery options in one workflow.'}</p>
      </div>

      <div className="flex items-start gap-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-xl px-4 py-3">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-indigo-600" />
        <span>{hi ? 'यह नियम-आधारित निर्णय-सहायता है, प्रशिक्षित/प्रमाणित AI मॉडल नहीं। सीमाएं सांकेतिक हैं — निर्णय से पहले KVK/कृषि अधिकारी से पुष्टि करें।' : 'Rule-based decision support, not a trained or validated prediction model. Thresholds are indicative — confirm with your KVK / agriculture officer before acting.'}</span>
      </div>

      {/* Inputs */}
      <div className="surface-card p-6 space-y-5">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 mb-2">{hi ? 'फसल' : 'Crop'}</div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(CROPS).map(([k, v]) => (
              <button key={k} type="button" onClick={() => setCrop(k)} className={`px-4 py-2.5 rounded-xl border text-sm font-bold transition ${crop === k ? 'border-indigo-500 bg-indigo-50 text-indigo-800 shadow-sm' : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'}`}>
                <span className="mr-1.5">{v.icon}</span>{hi ? v.hi : v.en}
              </button>
            ))}
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          <label className="text-xs font-bold text-slate-600 space-y-1.5 block">{hi ? 'वृद्धि अवस्था' : 'Growth stage'}
            <select value={stageIdx} onChange={e => setStageIdx(Number(e.target.value))} className="w-full border border-slate-200 rounded-xl px-3 text-sm font-semibold">
              {c.stages.map(([n], i) => <option key={n} value={i}>{n}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold text-slate-600 space-y-1.5 block">{hi ? 'क्षेत्र (एकड़)' : 'Field size (acres)'}
            <input type="number" min="0.1" step="0.5" value={acres} onChange={e => setAcres(Math.max(0.1, Number(e.target.value) || 0.1))} className="w-full border border-slate-200 rounded-xl px-3 text-sm font-semibold" />
          </label>
          <div className="text-xs font-bold text-slate-600 space-y-1.5">{hi ? 'सिंचाई उपलब्ध?' : 'Irrigation available?'}
            <div><Seg value={field.irrigation} onChange={v => setField({ ...field, irrigation: v })} options={[['yes', hi ? 'हां' : 'Yes'], ['no', hi ? 'नहीं' : 'No']]} /></div>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          <div className="text-xs font-bold text-slate-600 space-y-1.5">{hi ? 'मिट्टी की नमी' : 'Soil moisture'}
            <div><Seg value={field.soil} onChange={v => setField({ ...field, soil: v })} options={[['dry', hi ? 'सूखी' : 'Dry'], ['normal', hi ? 'सामान्य' : 'Normal'], ['wet', hi ? 'गीली' : 'Wet']]} /></div>
          </div>
          <div className="text-xs font-bold text-slate-600 space-y-1.5">{hi ? 'जल निकासी' : 'Field drainage'}
            <div><Seg value={field.drainage} onChange={v => setField({ ...field, drainage: v })} options={[['poor', hi ? 'खराब' : 'Poor'], ['normal', hi ? 'सामान्य' : 'Normal'], ['good', hi ? 'अच्छी' : 'Good']]} /></div>
          </div>
        </div>
        <div className="border-t border-slate-100 pt-5 space-y-3">
          <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">{hi ? 'मौसम स्रोत' : 'Weather source'} · {farmLocation.name}</div>
          <Seg value={preset} onChange={pickPreset} options={Object.entries(PRESETS).map(([k, v]) => [k, hi ? v.hi : v.en])} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-bold text-slate-600">
            {[['rain', 'Rain 36h (mm)', 0, 150], ['wind', 'Wind (km/h)', 0, 80], ['temp', 'Temp (°C)', 0, 50], ['humidity', 'Humidity (%)', 0, 100]].map(([k, label, min, max]) => (
              <label key={k} className="block space-y-1">{label}: <span className="text-indigo-700">{Math.round(weather[k])}</span>
                <input type="range" min={min} max={max} value={weather[k]} disabled={preset === 'live'} onChange={e => setCustom({ ...custom, [k]: Number(e.target.value) })} className="w-full" />
              </label>
            ))}
          </div>
          {preset === 'live' && <p className="text-[11px] text-slate-500">{weatherAlert.isLive ? 'Using live forecast (Open-Meteo).' : 'Live forecast unavailable — using last known data.'} Pick a scenario to test "what if" conditions.</p>}
        </div>
      </div>

      {/* Workflow tabs */}
      <div className="grid grid-cols-3 gap-3">
        {steps.map(s => (
          <button key={s.id} onClick={() => setStep(s.id)} className={`text-left p-4 rounded-2xl border transition ${step === s.id ? 'border-indigo-500 bg-white shadow-lg' : 'border-slate-200 bg-white/70 hover:border-indigo-300'}`}>
            <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-widest text-indigo-600"><s.icon className="w-4 h-4" />{s.tag}</div>
            <div className="font-extrabold text-sm md:text-base text-slate-900 mt-1">{s.title}</div>
          </button>
        ))}
      </div>

      {step === 1 && (
        <div className="grid lg:grid-cols-5 gap-5">
          <div className="surface-card p-6 lg:col-span-2 text-center space-y-3">
            <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">{hi ? 'कुल जोखिम' : 'Overall risk'} · {c.en} · {risk.stageName}</div>
            <div className="text-6xl font-extrabold" style={{ color: BAR[risk.level] }}>{risk.overall}<span className="text-xl text-slate-400">/100</span></div>
            <span className={`inline-block px-4 py-1 rounded-full border text-sm font-extrabold ${LEVEL_STYLE[risk.level]}`}>{risk.level}</span>
            <button onClick={() => setStep(2)} className="mt-2 w-full py-3 rounded-xl bg-indigo-600 text-white font-extrabold text-sm">{hi ? 'कार्य योजना देखें →' : 'See action plan →'}</button>
            <button onClick={saveAssessment} className="w-full py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:border-indigo-300">{hi ? 'आकलन सेव करें' : 'Save this assessment'}</button>
          </div>
          <div className="surface-card p-6 lg:col-span-3 space-y-5">
            <div className="space-y-3">
              {Object.keys(HAZARDS).map(k => (
                <div key={k}>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1"><span>{hi ? HAZARDS[k].hi : HAZARDS[k].en}</span><span>{risk.scores[k]}/100</span></div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${risk.scores[k]}%`, background: BAR[levelOf(risk.scores[k])] }} /></div>
                </div>
              ))}
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 mb-2">{hi ? 'यह आकलन क्यों' : 'Why this assessment'}</div>
              <ul className="space-y-2">{risk.reasons.map((r, i) => <li key={i} className="flex gap-2 text-sm text-slate-700"><AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />{r}</li>)}</ul>
            </div>
          </div>
          {history.length > 0 && (
            <div className="surface-card p-6 lg:col-span-5">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 mb-3">{hi ? 'पिछले आकलन' : 'Recent assessments'}</div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {history.slice(0, 4).map(h => (
                  <div key={h.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                    <div className="font-extrabold capitalize">{CROPS[h.crop]?.icon} {CROPS[h.crop]?.en || h.crop}</div>
                    <div className="text-xs text-slate-500">{h.stage} · {h.acres} ac</div>
                    <div className="mt-1 flex items-center justify-between"><span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${LEVEL_STYLE[h.riskLevel]}`}>{h.riskLevel}</span><span className="text-xs font-bold">{h.riskScore}/100</span></div>
                    <div className="text-[10px] text-slate-400 mt-1">{h.createdAt ? new Date(h.createdAt).toLocaleString() : ''}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-slate-700">{doneCount}/{actions.length} {hi ? 'पूरे' : 'done'} · {hi ? 'अनुमानित कुल खर्च' : 'Estimated total cost'}: <span className="text-indigo-700">{inr(actions.reduce((s, a) => s + a.estCost, 0))}</span></div>
            <button onClick={copyPlan} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:border-indigo-300"><Copy className="w-4 h-4" />{hi ? 'प्लान कॉपी करें' : 'Copy plan'}</button>
          </div>
          {actions.length === 0 && <div className="surface-card p-6 text-sm text-slate-600">No preventive action needed right now for this crop stage. Re-check when the forecast changes.</div>}
          {actions.map((a, i) => {
            const key = `${crop}:${a.t}`; const isDone = !!done[key];
            return (
              <div key={key} className={`surface-card p-5 flex gap-4 items-start ${isDone ? 'opacity-60' : ''}`}>
                <button onClick={() => setDone({ ...done, [key]: !isDone })} aria-label="Toggle done" className="mt-0.5 text-indigo-600 shrink-0">{isDone ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}</button>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-900 text-white">#{i + 1}</span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${a.urg === 'Immediate' ? 'bg-rose-50 text-rose-700 border-rose-200' : a.urg === 'Within 24h' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>{a.urg}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">{a.feas}</span>
                    <span className="text-[10px] font-bold text-slate-500">{a.hazard !== 'general' ? HAZARDS[a.hazard].en : 'General'}</span>
                  </div>
                  <div className={`font-extrabold text-slate-900 ${isDone ? 'line-through' : ''}`}>{a.t}</div>
                  <p className="text-sm text-slate-600"><b>Why:</b> {a.why}</p>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500"><span><b>Est. cost:</b> {inr(a.estCost)}</span><span><b>Info still needed:</b> {a.need}</span></div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <div className="surface-card p-6 grid md:grid-cols-2 gap-6">
            <label className="block text-xs font-bold text-slate-600 space-y-2">{hi ? 'अनुमानित नुकसान' : 'Estimated crop damage'}: <span className="text-rose-600 text-base">{damage}%</span>
              <input type="range" min="5" max="100" step="5" value={damage} onChange={e => setDamage(Number(e.target.value))} className="w-full" />
            </label>
            <div className="text-xs font-bold text-slate-600 space-y-2">{hi ? 'नुकसान का कारण' : 'Cause of damage'}
              <div><Seg value={cause} onChange={setCause} options={Object.keys(HAZARDS).map(k => [k, HAZARDS[k].en.split(' /')[0]])} /></div>
            </div>
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            {recovery.options.map(o => (
              <div key={o.id} className={`surface-card p-5 space-y-3 ${o.recommended ? '!border-indigo-500 ring-2 ring-indigo-100' : ''} ${!o.viable ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="font-extrabold text-slate-900">{o.name}</div>
                  {o.recommended && <span className="text-[10px] font-extrabold px-2 py-1 rounded-full bg-indigo-600 text-white shrink-0">★ BEST NET</span>}
                  {!o.viable && <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-slate-100 text-slate-500 shrink-0">NOT SUITABLE</span>}
                </div>
                <p className="text-sm text-slate-600">{o.note}</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-slate-50 p-2"><div className="text-[10px] text-slate-500 font-bold">VALUE</div><div className="font-extrabold text-sm">{inr(o.value)}</div></div>
                  <div className="rounded-xl bg-slate-50 p-2"><div className="text-[10px] text-slate-500 font-bold">COST</div><div className="font-extrabold text-sm">{inr(o.cost)}</div></div>
                  <div className={`rounded-xl p-2 ${o.net >= 0 ? 'bg-indigo-50' : 'bg-rose-50'}`}><div className="text-[10px] text-slate-500 font-bold">NET</div><div className={`font-extrabold text-sm ${o.net >= 0 ? 'text-indigo-700' : 'text-rose-600'}`}>{inr(o.net)}</div></div>
                </div>
              </div>
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="surface-card p-5 space-y-2"><div className="font-extrabold text-sm flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-indigo-600" />{hi ? 'सुरक्षा जांच' : 'Safety checks'}</div>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">{recovery.safety.map(s => <li key={s}>{s}</li>)}</ul></div>
            <div className="surface-card p-5 space-y-2"><div className="font-extrabold text-sm flex items-center gap-2"><Phone className="w-4 h-4 text-indigo-600" />{hi ? 'विशेषज्ञ से संपर्क' : 'When to involve an expert'}</div>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">{recovery.referrals.map(s => <li key={s}>{s}</li>)}</ul></div>
          </div>
          <p className="text-[11px] text-slate-500">Values use indicative per-acre figures for {c.en} ({inr(c.valuePerAcre)}/acre gross) — replace with your own mandi rate and cost before deciding.</p>
        </div>
      )}
      <AdvisorInsights />
    </div>
  );
}
