import React, { useMemo } from 'react';
import { HealthInsights } from './insights/PageInsights';
import { CheckCircle2, AlertTriangle, XCircle, ArrowRight, Sprout, CloudRain, Wind, Thermometer, Calendar } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { farmSummary } from '../services/fieldReport';

const LEVEL = {
  good:   { icon: CheckCircle2, en: 'Healthy', hi: 'स्वस्थ', cls: 'good' },
  watch:  { icon: AlertTriangle, en: 'Watch', hi: 'ध्यान दें', cls: 'watch' },
  danger: { icon: XCircle, en: 'Needs help', hi: 'मदद चाहिए', cls: 'danger' },
};
const EMOJI = (n = '') => { const s = n.toLowerCase(); return s.includes('wheat') ? '🌾' : s.includes('paddy') || s.includes('rice') ? '🌱' : s.includes('mustard') ? '🌼' : s.includes('cotton') ? '☁️' : '🥬'; };

/** Khet Report Card — one simple traffic-light card per field: health, why, and what to do today. */
export default function FarmHealthView({ compact = false }) {
  const { crops, weatherAlert, setActiveTab } = useApp();
  const { lang } = useLanguage();
  const L = (en, hi) => (lang === 'hi' ? hi : en);
  const s = useMemo(() => farmSummary(crops || [], weatherAlert), [crops, weatherAlert]);
  const ringDeg = Math.round((s.avg / 100) * 360);

  return (
    <div className="cs-rc space-y-6">
      {!compact && (
        <header className="cs-page-hero">
          <span className="cs-page-kicker"><Sprout className="w-4 h-4" /> {L('Khet Report Card', 'खेत रिपोर्ट कार्ड')}</span>
          <h1>{L('How is my farm today?', 'आज मेरा खेत कैसा है?')}</h1>
          <p>{L('Green = fine, Yellow = keep an eye, Red = act today. Tap any card to fix it.', 'हरा = ठीक, पीला = ध्यान दें, लाल = आज ही काम करें। कार्ड दबाकर समाधान देखें।')}</p>
        </header>
      )}

      <section className="cs-rc-summary">
        <div className="cs-rc-ring" style={{ '--deg': `${ringDeg}deg` }}>
          <div><b>{s.avg}</b><span>/100</span></div>
        </div>
        <div className="cs-rc-sumtext">
          <h2>{L('Farm health score', 'खेत सेहत स्कोर')}</h2>
          <p>{s.reports.length} {L('fields', 'खेत')} · {s.acres.toFixed(1)} {L('acres', 'एकड़')}</p>
          <div className="cs-rc-chips">
            <span className="good">● {s.good} {L('healthy', 'स्वस्थ')}</span>
            <span className="watch">● {s.watch} {L('watch', 'ध्यान')}</span>
            <span className="danger">● {s.danger} {L('need help', 'मदद')}</span>
          </div>
        </div>
        <div className="cs-rc-weather">
          <span><Thermometer className="w-4 h-4" /> {weatherAlert.temperatureC}°C</span>
          <span><Wind className="w-4 h-4" /> {weatherAlert.windSpeedKmh} km/h</span>
          <span><CloudRain className="w-4 h-4" /> {weatherAlert.expectedRainfallMm} mm</span>
        </div>
      </section>

      <section className="cs-rc-grid">
        {s.reports.map((r) => {
          const lv = LEVEL[r.level]; const Icon = lv.icon;
          return (
            <article key={r.crop.id} className={`cs-rc-card ${lv.cls}`}>
              <div className="cs-rc-top">
                <span className="cs-rc-emoji">{EMOJI(r.crop.name)}</span>
                <div className="min-w-0">
                  <h3 className="truncate">{r.crop.name}</h3>
                  <p className="truncate">{r.crop.variety} · {r.crop.acres} {L('acres', 'एकड़')}</p>
                </div>
                <span className={`cs-rc-badge ${lv.cls}`}><Icon className="w-3.5 h-3.5" /> {L(lv.en, lv.hi)}</span>
              </div>
              <div className="cs-rc-bar"><i style={{ width: `${r.health}%` }} /></div>
              <div className="cs-rc-stats">
                <div><span>{L('Health', 'सेहत')}</span><b>{r.health}%</b></div>
                <div><span>{L('Damage', 'नुकसान')}</span><b>{r.damage}%</b></div>
                <div><span>{L('Stage', 'अवस्था')}</span><b>{r.ripe ? L('Ready', 'तैयार') : `${r.crop.stageProgress ?? 50}%`}</b></div>
              </div>
              {r.crop.expectedHarvestDate && <p className="cs-rc-date"><Calendar className="w-3.5 h-3.5" /> {L('Harvest', 'कटाई')}: {r.crop.expectedHarvestDate}</p>}
              <div className="cs-rc-todo">
                <span>{L('What to do today', 'आज क्या करें')}</span>
                <p>{L(r.action.en, r.action.hi)}</p>
              </div>
              <button className="cs-rc-btn" onClick={() => setActiveTab(r.action.tab)}>
                {L('Fix it now', 'अभी करें')} <ArrowRight className="w-4 h-4" />
              </button>
            </article>
          );
        })}
        {!s.reports.length && <p className="text-sm text-slate-500">{L('No crops yet — add one from Farm Cockpit.', 'अभी कोई फसल नहीं — खेत कॉकपिट से जोड़ें।')}</p>}
      </section>
      {!compact && <HealthInsights />}
    </div>
  );
}
