import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RecoveryInsights } from './insights/PageInsights';
import { Camera, Loader2, Sparkles, CheckCircle2, AlertTriangle, XCircle, CalendarDays, IndianRupee, TrendingUp, ShieldCheck, ChevronDown, Save, Trash2, FileText, Clock, Sprout, Lock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { estimateCropDamage } from '@/lib/api';
import { RCROPS, CAUSES, assessRecoveryPlan, cropKeyFromName } from '../services/recovery';
import * as db from '../services/db';

const inr = (n) => `₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`;
const AI_STAGE = { early: 0, vegetative: 1, flowering: 2, 'grain-filling': 3, 'harvest-ready': 9 };

async function toResizedDataUrl(file, max = 1024) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(url); }
}

const severityLabel = (p, L) => p < 20 ? L('Light', 'हल्का') : p < 45 ? L('Medium', 'मध्यम') : p < 70 ? L('Heavy', 'भारी') : L('Very heavy', 'बहुत भारी');

export default function RecoverOrLetGoView() {
  const { lang } = useLanguage();
  const { isAuthenticated, requireAuth } = useAuth();
  const { crops, setActiveTab, toast } = useApp();
  const L = (en, hi) => (lang === 'hi' ? hi : en);
  const estimate = estimateCropDamage;
  const fileRef = useRef(null);

  const first = crops?.[0];
  const [crop, setCrop] = useState(first ? cropKeyFromName(first.name) : 'wheat');
  const [cause, setCause] = useState('flood');
  const [stageIdx, setStageIdx] = useState(2);
  const [damagePct, setDamagePct] = useState(40);
  const [acres, setAcres] = useState(first?.acres || 2);
  const [showRates, setShowRates] = useState(false);
  const [price, setPrice] = useState('');
  const [yieldQ, setYieldQ] = useState('');
  const [costPerAcre, setCostPerAcre] = useState('');
  const [ai, setAi] = useState(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [photo, setPhoto] = useState(null);
  const [plans, setPlans] = useState([]);
  const [saving, setSaving] = useState(false);

  const c = RCROPS[crop];
  useEffect(() => { if (stageIdx > c.stages.length - 1) setStageIdx(c.stages.length - 1); }, [crop]); // eslint-disable-line
  useEffect(() => { if (isAuthenticated) db.listRecoveryPlans().then(setPlans).catch(() => {}); else setPlans([]); }, [isAuthenticated]);

  const r = useMemo(() => assessRecoveryPlan({ crop, cause, stageIdx, damagePct, acres, pricePerQ: price, yieldQPerAcre: yieldQ, costPerAcre }),
    [crop, cause, stageIdx, damagePct, acres, price, yieldQ, costPerAcre]);
  const maxNet = Math.max(1, ...r.options.map(o => Math.max(0, o.net)));

  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!requireAuth('login')) { toast(L('Sign in to use AI damage check', 'AI नुकसान जांच के लिए लॉगिन करें'), 'info'); return; }
    setAiError(''); setAiBusy(true); setAi(null);
    try {
      const dataUrl = await toResizedDataUrl(file);
      setPhoto(dataUrl);
      const res = await estimate({ data: { imageDataUrl: dataUrl } });
      if (!res.ok) { setAiError(res.error); return; }
      const est = res.estimate;
      if (!est.isCrop) { setAiError(L('This does not look like a crop field. Try another photo.', 'यह खेत की फोटो नहीं लगती। दूसरी फोटो आज़माएं।')); return; }
      setAi(est);
      if (est.crop !== 'other') setCrop(est.crop);
      if (est.cause !== 'unclear') setCause(est.cause);
      setDamagePct(Math.max(5, Math.min(95, est.damagePercent)));
      if (est.stage in AI_STAGE) {
        const max = RCROPS[est.crop !== 'other' ? est.crop : crop].stages.length - 1;
        setStageIdx(Math.min(AI_STAGE[est.stage], max));
      }
    } catch (err) { setAiError(err.message || 'AI error'); }
    finally { setAiBusy(false); }
  };

  const savePlan = async () => {
    if (!requireAuth('login')) { toast(L('Sign in to save your recovery plan', 'प्लान सेव करने के लिए लॉगिन करें'), 'info'); return; }
    setSaving(true);
    try {
      await db.insertRecoveryPlan(r);
      setPlans(await db.listRecoveryPlans());
      toast(L('Recovery plan saved — tick steps as you finish them', 'रिकवरी प्लान सेव हुआ — काम पूरा होने पर टिक करें'), 'success');
    } catch (err) { toast(err.message || 'Could not save', 'error'); }
    finally { setSaving(false); }
  };

  const toggleStep = async (plan, i) => {
    const done = new Set(plan.done_steps || []);
    done.has(i) ? done.delete(i) : done.add(i);
    const list = [...done].sort((a, b) => a - b);
    const status = list.length === (plan.steps || []).length ? 'completed' : 'active';
    setPlans(ps => ps.map(p => p.id === plan.id ? { ...p, done_steps: list, status } : p));
    try { await db.updateRecoveryPlan(plan.id, { done_steps: list, status }); }
    catch (err) { toast(err.message || 'Could not update', 'error'); db.listRecoveryPlans().then(setPlans).catch(() => {}); }
  };
  const removePlan = async (id) => {
    setPlans(ps => ps.filter(p => p.id !== id));
    try { await db.deleteRecoveryPlan(id); } catch (err) { toast(err.message || 'Could not delete', 'error'); }
  };

  const V = {
    recover: { cls: 'is-go', Icon: CheckCircle2, title: L('Yes — recover this crop', 'हाँ — फसल बचाओ'), sub: L(`Spending ${inr(r.recoveryCost)} brings back about ${inr(r.extraFromRecovery + r.recoveryCost > 0 ? r.recoveredExtra : 0)} of crop. Every ₹1 you spend returns about ₹${r.roi}.`, `${inr(r.recoveryCost)} खर्च करने पर लगभग ${inr(r.recoveredExtra)} की फसल वापस आएगी। हर ₹1 लगाने पर लगभग ₹${r.roi} वापस।`) },
    'recover-careful': { cls: 'is-wait', Icon: AlertTriangle, title: L('Recover — but carefully', 'बचाओ — लेकिन सोच-समझकर'), sub: L(`Recovery still earns a little more (${inr(r.extraFromRecovery)}), but the margin is thin. Do not spend more than ${inr(r.maxWorthCost)} in total.`, `रिकवरी से थोड़ा ज़्यादा फायदा (${inr(r.extraFromRecovery)}) है, पर मार्जिन कम है। कुल ${inr(r.maxWorthCost)} से ज़्यादा खर्च न करें।`) },
    'let-go': { cls: 'is-stop', Icon: XCircle, title: L('Do not spend on recovery — you will lose money', 'रिकवरी पर पैसा मत लगाओ — नुकसान होगा'), sub: L(`Recovering costs ${inr(r.recoveryCost)} and leaves you ${inr(r.lossIfRecover)} poorer than the better option below.`, `रिकवरी में ${inr(r.recoveryCost)} लगेंगे और नीचे वाले बेहतर विकल्प से ${inr(r.lossIfRecover)} कम मिलेगा।`) }
  }[r.verdict];
  const bestOpt = r.options.find(o => o.recommended);

  return (
    <div className="cs-rx space-y-6">
      {/* HERO */}
      <section className="cs-rx-hero">
        <div className="cs-rx-hero-copy">
          <span className="cs-eyebrow"><Sprout className="w-3.5 h-3.5" /> {L('Recovery Doctor', 'रिकवरी डॉक्टर')}</span>
          <h2 className="cs-display">{L('Crop damaged? Check the math before you spend.', 'फसल खराब हुई? खर्च से पहले हिसाब देखो।')}</h2>
          <p>{L('Tell us what happened. We tell you if recovery is worth it, what it will cost, how many days it takes, and when it is smarter to let go.', 'बताओ क्या हुआ। हम बताएंगे रिकवरी करनी चाहिए या नहीं, कितना खर्च होगा, कितने दिन लगेंगे, और कब छोड़ देना समझदारी है।')}</p>
        </div>
        <div className="cs-rx-hero-steps">
          {[[L('What happened', 'क्या हुआ'), '1'], [L('Verdict', 'फैसला'), '2'], [L('Day-by-day plan', 'दिन-वार प्लान'), '3']].map(([t, n]) => (
            <div key={n}><b>{n}</b><span>{t}</span></div>
          ))}
        </div>
      </section>

      <div className="cs-rx-grid">
        {/* INPUTS */}
        <section className="cs-panel cs-rx-inputs">
          <div className="cs-rx-head"><span className="cs-rx-num">1</span><h3>{L('What happened to your crop?', 'आपकी फसल को क्या हुआ?')}</h3></div>

          <button type="button" className="cs-rx-photo" onClick={() => fileRef.current?.click()} disabled={aiBusy}>
            {photo ? <img src={photo} alt="" /> : <span className="cs-rx-photo-ic">{aiBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5" />}</span>}
            <span className="cs-rx-photo-txt">
              <b>{aiBusy ? L('AI is checking the damage…', 'AI नुकसान जांच रहा है…') : L('Check damage from a photo', 'फोटो से नुकसान जांचें')}</b>
              <small>{isAuthenticated ? L('AI fills crop, cause and damage % for you', 'AI फसल, कारण और नुकसान % खुद भर देगा') : <><Lock className="w-3 h-3 inline" /> {L('Sign in to use AI', 'AI के लिए लॉगिन करें')}</>}</small>
            </span>
            <Sparkles className="w-4 h-4 cs-rx-photo-spark" />
          </button>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onPhoto} />
          {aiError && <p className="cs-rx-err">{aiError}</p>}
          {ai && <div className="cs-rx-ai"><Sparkles className="w-4 h-4" /><div><b>{L('AI estimate', 'AI अनुमान')}: {ai.damagePercent}% · {CAUSES[ai.cause]?.[lang] || ai.cause} <span>({ai.confidence}% {L('sure', 'भरोसा')})</span></b><p>{lang === 'hi' ? ai.observationsHindi : ai.observations}</p></div></div>}

          <label className="cs-rx-label">{L('Crop', 'फसल')}</label>
          {crops?.length > 0 && (
            <div className="cs-rx-farm">
              {crops.slice(0, 4).map(fc => (
                <button key={fc.id} type="button" onClick={() => { setCrop(cropKeyFromName(fc.name)); setAcres(fc.acres || 1); }}>{fc.name} · {fc.acres} {L('ac', 'एकड़')}</button>
              ))}
            </div>
          )}
          <div className="cs-rx-chips">
            {Object.entries(RCROPS).map(([k, v]) => (
              <button key={k} type="button" className={crop === k ? 'on' : ''} onClick={() => setCrop(k)}>{v.icon} {lang === 'hi' ? v.hi : v.en.split(' (')[0]}</button>
            ))}
          </div>

          <label className="cs-rx-label">{L('What caused the damage?', 'नुकसान किस वजह से?')}</label>
          <div className="cs-rx-causes">
            {Object.entries(CAUSES).map(([k, v]) => (
              <button key={k} type="button" className={cause === k ? 'on' : ''} onClick={() => setCause(k)}><span>{v.icon}</span>{lang === 'hi' ? v.hi : v.en}</button>
            ))}
          </div>

          <label className="cs-rx-label">{L('Crop stage right now', 'फसल अभी किस अवस्था में है')}</label>
          <div className="cs-rx-chips small">
            {c.stages.map((s, i) => (
              <button key={s[0]} type="button" className={stageIdx === i ? 'on' : ''} onClick={() => setStageIdx(i)}>{lang === 'hi' ? s[1] : s[0]}</button>
            ))}
          </div>

          <div className="cs-rx-row">
            <div className="cs-rx-damage">
              <div className="cs-rx-label-row"><label className="cs-rx-label">{L('How much is damaged?', 'कितना नुकसान हुआ?')}</label><b className={`sev-${damagePct < 20 ? 1 : damagePct < 45 ? 2 : damagePct < 70 ? 3 : 4}`}>{damagePct}% · {severityLabel(damagePct, L)}</b></div>
              <input type="range" min="5" max="95" step="5" value={damagePct} onChange={e => setDamagePct(Number(e.target.value))} aria-label={L('Damage percent', 'नुकसान प्रतिशत')} style={{ '--p': `${(damagePct - 5) / 0.9}%` }} />
              <div className="cs-rx-scale"><span>{L('Few plants', 'कुछ पौधे')}</span><span>{L('Half field', 'आधा खेत')}</span><span>{L('Almost all', 'लगभग सब')}</span></div>
            </div>
            <div className="cs-rx-acres">
              <label className="cs-rx-label" htmlFor="rx-acres">{L('Damaged area (acres)', 'नुकसान वाला रकबा (एकड़)')}</label>
              <input id="rx-acres" type="number" min="0.1" step="0.5" value={acres} onChange={e => setAcres(e.target.value)} />
            </div>
          </div>

          <button type="button" className="cs-rx-rates-toggle" onClick={() => setShowRates(s => !s)} aria-expanded={showRates}>
            <IndianRupee className="w-4 h-4" /> {L('Use my own rates (optional)', 'अपने रेट डालें (वैकल्पिक)')} <ChevronDown className={`w-4 h-4 ${showRates ? 'rot' : ''}`} />
          </button>
          {showRates && (
            <div className="cs-rx-rates">
              <label>{L('Mandi price ₹/quintal', 'मंडी भाव ₹/क्विंटल')}<input type="number" placeholder={String(c.price)} value={price} onChange={e => setPrice(e.target.value)} /></label>
              <label>{L('Normal yield q/acre', 'सामान्य उपज क्विं./एकड़')}<input type="number" placeholder={String(c.yieldQ)} value={yieldQ} onChange={e => setYieldQ(e.target.value)} /></label>
              <label>{L('Recovery cost ₹/acre', 'रिकवरी खर्च ₹/एकड़')}<input type="number" placeholder={String(r.costPerAcre)} value={costPerAcre} onChange={e => setCostPerAcre(e.target.value)} /></label>
            </div>
          )}
        </section>

        {/* VERDICT */}
        <section className="cs-rx-result">
          <div className={`cs-rx-verdict ${V.cls}`} aria-live="polite">
            <div className="cs-rx-head light"><span className="cs-rx-num">2</span><span className="cs-rx-tag">{L('CropShield verdict', 'CropShield फैसला')}</span></div>
            <div className="cs-rx-verdict-main">
              <V.Icon className="cs-rx-verdict-ic" />
              <div><h3>{V.title}</h3><p>{V.sub}</p></div>
            </div>
            <div className="cs-rx-kpis">
              <div><span><IndianRupee className="w-3.5 h-3.5" />{L('Recovery cost', 'रिकवरी खर्च')}</span><b>{inr(r.recoveryCost)}</b><small>{inr(r.costPerAcre)}/{L('acre', 'एकड़')}</small></div>
              <div><span><CalendarDays className="w-3.5 h-3.5" />{L('Days to recover', 'रिकवरी में दिन')}</span><b>{r.days} {L('days', 'दिन')}</b><small>{r.harvestDelay > 0 ? L(`harvest ~${r.harvestDelay} days late`, `कटाई ~${r.harvestDelay} दिन देर`) : L('no harvest delay', 'कटाई में देरी नहीं')}</small></div>
              <div><span><TrendingUp className="w-3.5 h-3.5" />{r.extraFromRecovery >= 0 ? L('Extra money if you recover', 'बचाने पर ज़्यादा पैसा') : L('Loss if you recover', 'बचाने पर नुकसान')}</span><b className={r.extraFromRecovery >= 0 ? 'pos' : 'neg'}>{r.extraFromRecovery >= 0 ? '+' : '−'}{inr(r.extraFromRecovery)}</b><small>{L('vs best other option', 'दूसरे सबसे अच्छे विकल्प से')}</small></div>
            </div>
            <div className="cs-rx-break">
              <ShieldCheck className="w-4 h-4" />
              <span>{r.maxWorthCost > 0
                ? L(<>Recovery is worth it only if total spend stays <b>under {inr(r.maxWorthCost)}</b>.</>, <>रिकवरी तभी फायदेमंद है जब कुल खर्च <b>{inr(r.maxWorthCost)} से कम</b> रहे।</>)
                : L('No amount of spending makes recovery pay back here.', 'यहाँ कितना भी खर्च करें, रिकवरी से पैसा वापस नहीं आएगा।')}</span>
            </div>
            {r.warnings.length > 0 && (
              <ul className="cs-rx-warn">{r.warnings.map((w, i) => <li key={i}><AlertTriangle className="w-3.5 h-3.5" />{lang === 'hi' ? w.hi : w.en}</li>)}</ul>
            )}
          </div>

          {/* OPTIONS */}
          <div className="cs-panel cs-rx-options">
            <div className="cs-panel-title">{L('Money in your pocket — every option', 'हर विकल्प में आपकी जेब में पैसा')}</div>
            {r.options.map(o => (
              <div key={o.id} className={`cs-rx-opt ${o.recommended ? 'best' : ''}`}>
                <div className="cs-rx-opt-top">
                  <span>{lang === 'hi' ? o.hi : o.en}</span>
                  <b className={o.net < 0 ? 'neg' : ''}>{o.net < 0 ? '−' : ''}{inr(o.net)}</b>
                </div>
                <div className="cs-rx-bar"><i style={{ width: `${Math.max(2, (Math.max(0, o.net) / maxNet) * 100)}%` }} /></div>
                <small>{L('Value', 'कीमत')} {inr(o.value)} · {L('Cost', 'खर्च')} {inr(o.cost)}{o.recommended ? ` · ★ ${L('Best', 'सबसे अच्छा')}` : ''}</small>
              </div>
            ))}
            <div className="cs-rx-facts">
              <div><span>{L('Healthy crop value', 'स्वस्थ फसल की कीमत')}</span><b>{inr(r.gross)}</b></div>
              <div><span>{L('Already lost', 'अब तक नुकसान')}</span><b className="neg">−{inr(r.lossSoFar)}</b></div>
              <div><span>{L('Recovery can bring back', 'रिकवरी से वापस')}</span><b className="pos">+{inr(r.recoveredExtra)}</b></div>
            </div>
          </div>
        </section>
      </div>

      {/* DAWAI PRESCRIPTION */}
      <section className="cs-panel cs-rx-dawai">
        <div className="cs-rx-dawai-head">
          <div className="cs-rx-head"><span className="cs-rx-num">₹</span><h3>{L(`Dawai prescription for ${r.acres} acre${r.acres === 1 ? '' : 's'}`, `${r.acres} एकड़ के लिए दवा पर्ची`)}</h3></div>
          <div className="cs-rx-dawai-total">
            <span>{L('Medicine bill', 'दवा का बिल')}</span><b>{inr(r.dawai.total)}</b>
            <small>{L(`${inr(r.dawai.perAcre)} per acre`, `${inr(r.dawai.perAcre)} प्रति एकड़`)}</small>
          </div>
        </div>
        <div className="cs-rx-dawai-grid">
          {r.dawai.items.map((m, i) => (
            <div key={i} className={`cs-rx-med ${m.alternative ? 'is-organic' : ''}`}>
              <div className="cs-rx-med-top">
                <span className={`cs-rx-med-kind k-${m.kind}`}>{m.alternative ? L('Organic option', 'जैविक विकल्प') : m.kind === 'chemical' ? L('Medicine', 'दवा') : m.kind === 'fertiliser' ? L('Nutrient', 'खाद') : L('Material', 'सामग्री')}</span>
                <b>{inr(m.cost)}</b>
              </div>
              <h4>{lang === 'hi' ? m.hi : m.en}</h4>
              <p>{L(`Dose ${m.dose} ${m.unit}/acre · Buy ${m.qty} ${m.unit}`, `मात्रा ${m.dose} ${m.unit}/एकड़ · खरीदें ${m.qty} ${m.unit}`)}</p>
              <small><Clock className="w-3 h-3" /> {m.when}</small>
            </div>
          ))}
        </div>
        {r.dawai.organicTotal > 0 && <p className="cs-rx-note">{L(`Organic options (≈ ${inr(r.dawai.organicTotal)}) are alternatives and not added to the bill.`, `जैविक विकल्प (≈ ${inr(r.dawai.organicTotal)}) बिल में नहीं जोड़े गए हैं।`)}</p>}
      </section>

      {/* PLAN + INSURANCE */}
      <div className="cs-rx-grid">
        <section className="cs-panel cs-rx-plan">
          <div className="cs-rx-head"><span className="cs-rx-num">3</span><h3>{r.verdict === 'let-go' ? L('If you still choose to recover — the plan', 'फिर भी बचाना चाहें — तो यह प्लान') : L(`Your ${r.days}-day recovery plan`, `आपका ${r.days} दिन का रिकवरी प्लान`)}</h3></div>
          {r.verdict === 'let-go' && <p className="cs-rx-note">{L(`Recommended instead: ${bestOpt.en}.`, `इसके बजाय सलाह: ${bestOpt.hi}।`)}</p>}
          <ol className="cs-rx-timeline">
            {r.steps.map((s, i) => (
              <li key={i}>
                <span className="cs-rx-day">{s.from === s.to ? L(`Day ${s.from}`, `दिन ${s.from}`) : L(`Day ${s.from}–${s.to}`, `दिन ${s.from}–${s.to}`)}</span>
                <div><p>{lang === 'hi' ? s.hi : s.en}</p>{s.amount > 0 && <small>≈ {inr(s.amount)}</small>}</div>
              </li>
            ))}
          </ol>
          <div className="cs-rx-costs">
            {r.costBreakdown.map(b => <div key={b.key}><span>{lang === 'hi' ? b.hi : b.en}</span><b>{inr(b.amount)}</b></div>)}
            <div className="total"><span>{L('Total recovery cost', 'कुल रिकवरी खर्च')}</span><b>{inr(r.recoveryCost)}</b></div>
          </div>
          <div className="cs-rx-actions">
            <button type="button" className="cs-btn-primary" onClick={savePlan} disabled={saving}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}{L('Save plan & track daily', 'प्लान सेव करें और रोज़ ट्रैक करें')}</button>
            <button type="button" className="cs-btn-ghost" onClick={() => setActiveTab('disease-scanner')}><Camera className="w-4 h-4" />{L('Find the exact medicine', 'सही दवा पता करें')}</button>
          </div>
          <p className="cs-rx-disclaimer">{L('Estimates based on typical costs and MSP-level prices. Confirm doses with your KVK / agriculture officer.', 'अनुमान सामान्य खर्च और MSP स्तर के भाव पर आधारित हैं। दवा की मात्रा अपने KVK / कृषि अधिकारी से पक्की करें।')}</p>
        </section>

        <aside className="cs-rx-side">
          <div className={`cs-panel cs-rx-ins ${r.insurance.eligible ? 'yes' : ''}`}>
            <div className="cs-panel-title"><ShieldCheck className="w-4 h-4" /> {L('Crop insurance (PMFBY)', 'फसल बीमा (PMFBY)')}</div>
            {r.insurance.eligible ? (
              <>
                <b className="cs-rx-ins-amt">~{inr(r.insurance.estimate)}</b>
                <p>{L('Rough claim estimate if your crop is insured — actual amount depends on your state\'s sum insured and the official survey.', 'अगर फसल का बीमा है तो क्लेम का मोटा अनुमान — असली रकम आपके राज्य की बीमा राशि और सरकारी सर्वे पर निर्भर है।')}</p>
              </>
            ) : <p>{L('Claims usually start at 33% damage. Still report it — damage can grow.', 'क्लेम आमतौर पर 33% नुकसान से शुरू होता है। फिर भी सूचना दें — नुकसान बढ़ सकता है।')}</p>}
            <div className="cs-rx-deadline"><Clock className="w-4 h-4" />{L('Report within 72 hours of the damage', 'नुकसान के 72 घंटे के अंदर सूचना दें')}</div>
            <button type="button" className="cs-btn-ghost w-full" onClick={() => setActiveTab('damage-report')}><FileText className="w-4 h-4" />{L('File damage report', 'नुकसान रिपोर्ट भरें')}</button>
          </div>

          <div className="cs-panel cs-rx-saved">
            <div className="cs-panel-title"><CalendarDays className="w-4 h-4" /> {L('My recovery plans', 'मेरे रिकवरी प्लान')}</div>
            {!isAuthenticated && <p className="cs-rx-muted">{L('Sign in to save plans and tick off steps day by day.', 'प्लान सेव करने और रोज़ टिक करने के लिए लॉगिन करें।')}</p>}
            {isAuthenticated && plans.length === 0 && <p className="cs-rx-muted">{L('No saved plans yet. Save the plan on the left.', 'अभी कोई प्लान सेव नहीं। बाईं ओर का प्लान सेव करें।')}</p>}
            {plans.map(p => {
              const total = (p.steps || []).length, done = (p.done_steps || []).length;
              const day = Math.max(0, Math.floor((Date.now() - new Date(p.created_at).getTime()) / 86400000));
              return (
                <details key={p.id} className="cs-rx-plancard">
                  <summary>
                    <span>{RCROPS[p.crop]?.icon} <b>{lang === 'hi' ? RCROPS[p.crop]?.hi : RCROPS[p.crop]?.en.split(' (')[0]}</b> · {CAUSES[p.cause]?.[lang] || p.cause} · {p.damage_pct}%</span>
                    <small>{p.status === 'completed' ? L('Completed', 'पूरा') : L(`Day ${Math.min(day, p.recovery_days)} of ${p.recovery_days}`, `दिन ${Math.min(day, p.recovery_days)} / ${p.recovery_days}`)} · {done}/{total}</small>
                    <div className="cs-rx-bar sm"><i style={{ width: `${total ? (done / total) * 100 : 0}%` }} /></div>
                  </summary>
                  <ul>
                    {(p.steps || []).map((s, i) => (
                      <li key={i}><label><input type="checkbox" checked={(p.done_steps || []).includes(i)} onChange={() => toggleStep(p, i)} /><span><em>{L(`Day ${s.from}`, `दिन ${s.from}`)}</em> {lang === 'hi' ? s.hi : s.en}</span></label></li>
                    ))}
                  </ul>
                  <button type="button" className="cs-rx-del" onClick={() => removePlan(p.id)}><Trash2 className="w-3.5 h-3.5" />{L('Delete', 'हटाएं')}</button>
                </details>
              );
            })}
          </div>
        </aside>
      </div>
      <RecoveryInsights />
    </div>
  );
}
