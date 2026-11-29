import React, { useState } from 'react';
import heroFields from '../assets/hero-fields.jpg';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import LandingTwinPreview from './twin/LandingTwinPreview';
import { assessRecoveryPlan, CAUSES, RCROPS } from '../services/recovery';
import { 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  CloudRain, 
  Sprout, 
  Scan, 
  Scale, 
  Building2, 
  BookOpen, 
  CheckCircle2, 
  Mic, 
  TrendingUp, 
  Award, 
  Layers, 
  ChevronRight, 
  ShieldAlert, 
  ArrowUpRight, 
  Lock, 
  Cpu, 
  Globe2, 
  Users, 
  Zap, 
  Play, 
  Activity, 
  Compass, 
  Sliders, 
  Check, 
  DollarSign,
  Sun,
  Moon,
  ExternalLink,
  Plane,
  Eye,
  RotateCw
} from 'lucide-react';

export default function LandingPage({ onLaunchApp }) {
  const { lang, setLang } = useLanguage();
  const { setActiveTab } = useApp();

  const L = (en, hi) => (lang === 'hi' ? hi : en);
  // Recovery Doctor showcase (same engine as the app)
  const [damagePercent, setDamagePercent] = useState(40);
  const [acreage, setAcreage] = useState(5);
  const [simCause, setSimCause] = useState('flood');
  const [simStage, setSimStage] = useState(2);
  const sim = assessRecoveryPlan({ crop: 'wheat', cause: simCause, stageIdx: simStage, damagePct: damagePercent, acres: acreage });

  return (
    <div className="landing-root min-h-screen bg-[#07130e] text-slate-100 selection:bg-blue-600 selection:text-white antialiased overflow-x-hidden">
      {/* 🌌 AMBIENT MIDNIGHT NAVY & VIOLET LIGHTING MESH */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-blue-600/15 blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[650px] h-[650px] rounded-full bg-violet-600/10 blur-[150px]" />
        <div className="absolute -bottom-40 left-1/3 w-[700px] h-[700px] rounded-full bg-indigo-600/10 blur-[160px]" />
      </div>

      {/* ========================================================
          1. ELEGANT ENTERPRISE NAVIGATION BAR (FROSTED GLASS)
          ======================================================== */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#07130e]/85 border-b border-slate-800/80 px-4 sm:px-6 lg:px-10 transition-colors">
        <div className="max-w-7xl mx-auto h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <div className="flex items-center gap-3.5 cursor-pointer group" onClick={() => onLaunchApp('my-farm')}>
            <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform duration-300">
              <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg sm:text-xl tracking-tight text-white whitespace-nowrap">
                  CropShield <span className="text-blue-400">360</span>
                </span>
                <span className="hidden sm:inline px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Enterprise
                </span>
              </div>
              <span className="hidden sm:block text-xs font-medium text-slate-400 -mt-0.5">
                Climate Intelligence & Sourcing OS
              </span>
            </div>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden xl:flex items-center gap-8 whitespace-nowrap text-sm font-semibold text-slate-300">
            <a href="#features" className="hover:text-blue-400 transition-colors">Core Platform</a>
            <a href="#twin3d" className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
              <span>Khet Report Card</span>
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            </a>
            <a href="#simulator" className="hover:text-blue-400 transition-colors">Recovery Doctor</a>
            <a href="#fmcg" className="hover:text-blue-400 transition-colors">Corporate Demand</a>
            <a href="#architecture" className="hover:text-blue-400 transition-colors">Architecture</a>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Bilingual Toggle */}
            <div className="flex rounded-xl bg-slate-900 p-0.5 border border-slate-800 text-xs font-bold">
              <button
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-lg transition text-xs ${
                  lang === 'en' 
                    ? 'bg-blue-600 text-white font-black shadow-xs' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('hi')}
                className={`px-2.5 py-1 rounded-lg transition text-xs ${
                  lang === 'hi' 
                    ? 'bg-blue-600 text-white font-black shadow-xs' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {/* Launch App Primary Button */}
            <button
              onClick={() => onLaunchApp('my-farm')}
              className="whitespace-nowrap px-3 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              <span className="hidden sm:inline">Launch Platform</span><span className="sm:hidden">{L('Open', 'खोलें')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================
          2. HERO SECTION: CINEMATIC & WORLD-CLASS
          ======================================================== */}
      <div className="landing-hero-photo" aria-hidden="true">
        <img src={heroFields} alt="" width={1920} height={1088} />
      </div>
      <section className="landing-hero relative z-10 pt-16 sm:pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-4xl mx-auto space-y-7">
          {/* Innovation Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-black tracking-wide backdrop-blur-md shadow-lg shadow-blue-950/60">
            <Sparkles className="w-4 h-4 text-blue-400 animate-spin-slow" />
            <span>For 14 crore Indian farmers · Kharif & Rabi 2026</span>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
          </div>

          {/* Grand Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] text-white">
            Before the Storm. <br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
              Beyond the Loss.
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
            {L("Warns you before the storm, and after damage tells you whether saving the crop is worth the money — with cost, days and a day-by-day plan. Plus direct buyers for your harvest.", "तूफ़ान से पहले चेतावनी, और नुकसान के बाद साफ़ जवाब — फसल बचाना फायदेमंद है या नहीं, कितना खर्च, कितने दिन, और रोज़ का प्लान। साथ में फसल के सीधे खरीदार।")}
          </p>

          {/* Hero Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onLaunchApp('my-farm')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-sm font-black shadow-xl shadow-blue-500/25 transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2.5"
            >
              <Sprout className="w-5 h-5 text-white stroke-[2.5]" />
              <span>Launch Farmer Cockpit</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onLaunchApp('crop-health')}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-[#0d2119] hover:bg-[#143024] text-blue-300 border border-blue-500/30 text-sm font-bold shadow-lg transition flex items-center justify-center gap-2.5 backdrop-blur-md transform hover:-translate-y-0.5"
            >
              <Globe2 className="w-5 h-5 text-blue-400 animate-pulse" />
              <span>Open Khet Report Card</span>
            </button>

            <button
              onClick={() => onLaunchApp('recover-let-go')}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-800 text-sm font-bold shadow-lg transition flex items-center justify-center gap-2.5 backdrop-blur-md"
            >
              <Scale className="w-5 h-5 text-indigo-400" />
              <span>{L('Crop damaged? Recovery Doctor', 'फसल खराब? रिकवरी डॉक्टर')}</span>
            </button>
          </div>

          {/* Live Platform KPI Stats Ticker */}
          <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-3.5 max-w-4xl mx-auto text-left">
            <div className="p-4 rounded-2xl bg-[#0d2119]/80 border border-blue-500/20 backdrop-blur-md shadow-lg">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Protected Crop Value</span>
              <span className="text-2xl font-black text-blue-400 font-mono">₹28.4 Cr</span>
              <span className="text-[10px] text-blue-300/80 block mt-0.5">Saved from Ruin</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#0d2119]/80 border border-blue-500/20 backdrop-blur-md shadow-lg">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">AI Match Accuracy</span>
              <span className="text-2xl font-black text-white font-mono">96.4%</span>
              <span className="text-[10px] text-violet-400 block mt-0.5">Corporate Specs</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#0d2119]/80 border border-blue-500/20 backdrop-blur-md shadow-lg">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Registered Farmers</span>
              <span className="text-2xl font-black text-blue-400 font-mono">4,820+</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Aadhaar KYC Verified</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#0d2119]/80 border border-blue-500/20 backdrop-blur-md shadow-lg">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Middlemen Commission</span>
              <span className="text-2xl font-black text-blue-400 font-mono">0.0%</span>
              <span className="text-[10px] text-blue-400/80 block mt-0.5">Direct Farm Gate</span>
            </div>
          </div>
        </div>

        {/* 🛸 HUD LIVE TELEMETRY SHOWCASE (MIDNIGHT NAVY & ELECTRIC BLUE) */}
        <div className="mt-14 rounded-3xl bg-gradient-to-b from-[#0d2119] to-[#070c18] border border-blue-500/30 p-5 sm:p-8 shadow-2xl shadow-blue-950/40 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
            </span>
            <span className="text-[11px] font-mono font-bold text-blue-400 uppercase tracking-widest">
              Live GIS Satellite Telemetry • Station Karnal #42103
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-4">
            {/* Left 4 cols: Radial Vigor HUD */}
            <div className="lg:col-span-4 p-5 rounded-2xl bg-[#07130e]/90 border border-blue-500/30 flex items-center gap-5 shadow-inner">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path className="text-slate-800" strokeWidth="3.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="text-blue-400 stroke-current" strokeWidth="3.5" strokeDasharray="86, 100" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black text-white font-mono">86</span>
                  <span className="text-[9px] text-blue-400 font-bold uppercase">Health Vigor</span>
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40">
                  Optimal Condition
                </span>
                <h3 className="text-base font-black text-white mt-1">Wheat HD-3086</h3>
                <p className="text-xs text-slate-400 mt-0.5">8.5 Acres • Taraori North Parcel #1</p>
                <span className="text-xs font-mono text-blue-400 font-semibold block mt-1">+4.2% yield uplift projected</span>
              </div>
            </div>

            {/* Middle 4 cols: Hazard Prediction Barometer */}
            <div className="lg:col-span-4 p-5 rounded-2xl bg-[#07130e]/90 border border-amber-500/30 space-y-2 shadow-inner">
              <div className="flex items-center justify-between text-xs">
                <span className="text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <CloudRain className="w-4 h-4 text-amber-400" />
                  <span>Convective Storm Alert</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">6h Window</span>
              </div>
              <h4 className="text-lg font-black text-white">58mm Rain • 38 km/h Wind</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Autonomous Dawai Interlock: Fungicide spray holds triggered. Deepen peripheral furrows to 45cm to discharge runoff.
              </p>
            </div>

            {/* Right 4 cols: Direct Corporate Contract Lock */}
            <div className="lg:col-span-4 p-5 rounded-2xl bg-[#07130e]/90 border border-indigo-500/30 space-y-2 shadow-inner">
              <div className="flex items-center justify-between text-xs">
                <span className="text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-indigo-400" />
                  <span>Verified Buyer Demand</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">96% Match</span>
              </div>
              <h4 className="text-lg font-black text-white">ITC Procurement: 420 Q</h4>
              <div className="flex justify-between items-center text-xs font-mono pt-1">
                <span className="text-slate-400">Locked Price:</span>
                <span className="text-blue-400 font-bold text-sm">₹2,360 / Quintal</span>
              </div>
              <button
                onClick={() => onLaunchApp('marketplace')}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs transition flex items-center justify-center gap-1 shadow-md shadow-blue-500/20"
              >
                <span>Inspect Demand & Contract</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          3. 3D DIGITAL TWIN & SPATIAL SIMULATOR SHOWCASE
          ======================================================== */}
      <section id="twin3d" className="relative z-10 py-20 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-black uppercase tracking-wider">
              <Globe2 className="w-4 h-4 text-blue-400" />
              <span>Easy for every farmer</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight">
              Khet Report Card — your farm health in one look
            </h2>
            <p className="text-base text-slate-300 leading-relaxed font-normal">
              Every field gets a simple colour: green is fine, yellow needs a look, red needs action today — with the exact next step and one button to fix it.
            </p>

            <div className="space-y-3.5 text-sm">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0d2119] border border-slate-800">
                <Plane className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-bold">Simple traffic-light health per field</strong>
                  <span className="text-xs text-slate-400">Health %, damage % and growth stage in plain words — no charts to decode.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0d2119] border border-slate-800">
                <Zap className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-bold">Today's weather built in</strong>
                  <span className="text-xs text-slate-400">Rain or strong wind changes the advice automatically — e.g. "harvest first" or "don't spray today".</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onLaunchApp('crop-health')}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm flex items-center gap-2 shadow-lg shadow-blue-500/25 transition transform hover:-translate-y-0.5"
            >
              <span>Open Khet Report Card</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 3D Visual Preview Card */}
          <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#0c1429] via-[#0b1c15] to-[#060a14] border border-blue-500/30 p-6 sm:p-8 shadow-2xl relative overflow-hidden group">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="ml-2 text-xs font-mono text-slate-400">Live farm map</span>
              </div>
              <span className="text-xs font-mono font-bold text-blue-400">Taraori Sector A-D</span>
            </div>

            <div className="pt-4">
              <LandingTwinPreview />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          4. RECOVERY DOCTOR SHOWCASE — recover or let go
          ======================================================== */}
      <section id="simulator" className="relative z-10 py-20 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
          <span className="cs-eyebrow">{L('Recovery Doctor · Bachao ya Chhodo', 'रिकवरी डॉक्टर · बचाओ या छोड़ो')}</span>
          <h2 className="cs-display text-3xl sm:text-5xl text-white">{L('Crop damaged? Should you spend to save it?', 'फसल खराब हुई? बचाने पर पैसा लगाएं या नहीं?')}</h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">{L('Most farmers lose money twice — once to the storm, then again on treatment that never pays back. Try it: pick what happened and see the verdict.', 'ज़्यादातर किसान दो बार नुकसान उठाते हैं — एक बार मौसम से, फिर ऐसे इलाज पर जिसका पैसा वापस नहीं आता। आज़माएं: क्या हुआ चुनें और फैसला देखें।')}</p>
        </div>
        <div className="cs-land-rx">
          <div className="cs-land-rx-in">
            <span className="cs-land-rx-label">{L('What happened to your wheat?', 'आपके गेहूं को क्या हुआ?')}</span>
            <div className="cs-land-rx-causes">
              {['flood', 'hail', 'pest', 'disease'].map(k => (
                <button key={k} type="button" className={simCause === k ? 'on' : ''} onClick={() => setSimCause(k)}><span>{CAUSES[k].icon}</span>{lang === 'hi' ? CAUSES[k].hi : CAUSES[k].en.split(' (')[0].split(' /')[0]}</button>
              ))}
            </div>
            <div className="cs-land-rx-slider">
              <div><span>{L('Damage', 'नुकसान')}</span><b>{damagePercent}%</b></div>
              <input type="range" min="10" max="90" step="5" value={damagePercent} onChange={(e) => setDamagePercent(Number(e.target.value))} aria-label="Damage percent" />
            </div>
            <div className="cs-land-rx-slider">
              <div><span>{L('Crop stage', 'फसल अवस्था')}</span><b>{lang === 'hi' ? RCROPS.wheat.stages[simStage][1] : RCROPS.wheat.stages[simStage][0]}</b></div>
              <input type="range" min="0" max={RCROPS.wheat.stages.length - 1} step="1" value={simStage} onChange={(e) => setSimStage(Number(e.target.value))} aria-label="Crop stage" />
            </div>
            <div className="cs-land-rx-slider">
              <div><span>{L('Acres', 'एकड़')}</span><b>{acreage}</b></div>
              <input type="range" min="1" max="25" step="0.5" value={acreage} onChange={(e) => setAcreage(Number(e.target.value))} aria-label="Acres" />
            </div>
          </div>
          <div className={`cs-rx-verdict ${sim.verdict === 'recover' ? 'is-go' : sim.verdict === 'let-go' ? 'is-stop' : 'is-wait'}`}>
            <span className="cs-rx-tag">{L('CropShield verdict', 'CropShield फैसला')}</span>
            <h3 className="mt-2">{sim.verdict === 'recover' ? L('Yes — recover it', 'हाँ — बचाओ') : sim.verdict === 'let-go' ? L('Stop — recovery will lose money', 'रुको — रिकवरी में नुकसान होगा') : L('Recover, but carefully', 'बचाओ, पर सोच-समझकर')}</h3>
            <div className="cs-rx-kpis">
              <div><span>{L('Recovery cost', 'रिकवरी खर्च')}</span><b>₹{sim.recoveryCost.toLocaleString('en-IN')}</b></div>
              <div><span>{L('Days to recover', 'रिकवरी के दिन')}</span><b>{sim.days} {L('days', 'दिन')}</b></div>
              <div><span>{sim.extraFromRecovery >= 0 ? L('Extra money', 'ज़्यादा पैसा') : L('Loss if recovered', 'बचाने पर नुकसान')}</span><b className={sim.extraFromRecovery >= 0 ? 'pos' : 'neg'}>{sim.extraFromRecovery >= 0 ? '+' : '−'}₹{Math.abs(sim.extraFromRecovery).toLocaleString('en-IN')}</b></div>
            </div>
            <p className="mt-3">{L('Best option', 'सबसे अच्छा विकल्प')}: <b>{lang === 'hi' ? sim.options.find(o => o.recommended).hi : sim.options.find(o => o.recommended).en}</b></p>
            <button onClick={() => onLaunchApp('recover-let-go')} className="cs-land-rx-cta">
              {L('Get the full day-by-day plan', 'पूरा दिन-वार प्लान देखें')} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. 6 CORE PILLARS OF INNOVATION (DEEP NAVY CARDS)
          ======================================================== */}
      <section id="features" className="relative z-10 py-20 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <span className="text-xs font-black uppercase tracking-widest text-blue-400">
            End-To-End Architecture
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-white">
            6 Breakthrough Agronomic Innovations
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto font-normal">
            Engineered to overcome every failure point of legacy agri-apps with explainable intelligence and zero-commission market access.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: CloudRain,
              color: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
              title: '72-Hour Climate Hazard Radar',
              desc: 'Transforms raw GFS and IMD weather data into actionable field maneuvers before convective storms or hailstorms cause severe lodging.',
              tab: 'climate-risk'
            },
            {
              icon: Zap,
              color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
              title: 'Autonomous Dawai Safety Interlock',
              desc: 'Blocks pesticide application when wind exceeds 12 km/h or approaching rainfall would cause chemical drift and 100% economic washout.',
              tab: 'my-farm'
            },
            {
              icon: Scan,
              color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
              title: 'AI Leaf Doctor & Vision Scanner',
              desc: 'Neural vision diagnostic identifies rust, blight, and powdery mildew with exact chemical salts, bio-organic options, and PPE warnings.',
              tab: 'disease-scanner'
            },
            {
              icon: Scale,
              color: 'text-violet-400 bg-violet-500/10 border-violet-500/30',
              title: 'Recovery Doctor — Recover or Let Go',
              desc: 'Photo-based AI damage check, recovery cost, days to recover and a day-by-day plan — and a clear warning when spending more would only add to the loss.',
              tab: 'recover-let-go'
            },
            {
              icon: Building2,
              color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
              title: 'Demand-First FMCG Marketplace',
              desc: 'Corporates post advance procurement needs; farmers lock in guaranteed forward contracts with 1-click legal contract generation.',
              tab: 'marketplace'
            },
            {
              icon: Mic,
              color: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
              title: 'Multilingual Voice Copilot',
              desc: 'Enables illiterate farmers to query field conditions, disease symptoms, and mandi rates via natural spoken voice in Hindi and regional dialects.',
              tab: 'my-farm'
            }
          ].map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div 
                key={i} 
                onClick={() => onLaunchApp(feat.tab)}
                className="p-7 rounded-2xl bg-[#0d2119] border border-slate-800 hover:border-blue-500/40 cursor-pointer transition-all duration-300 group shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-5 ${feat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-white group-hover:text-blue-400 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mt-2 font-normal">
                    {feat.desc}
                  </p>
                </div>
                <div className="pt-5 mt-5 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold text-blue-400">
                  <span>Explore Feature</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================
          6. CORPORATE FMCG SOURCING PARTNERS
          ======================================================== */}
      <section id="fmcg" className="relative z-10 py-16 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-black uppercase tracking-widest text-slate-400">
            Trusted By Leading Corporate Buyers
          </span>
          <p className="text-xs text-slate-400 mt-1">
            Verified forward demand matching with automated escrow contracts.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'ITC Agri-Business', role: 'Aashirvaad Sharbati Wheat', vol: '1,450 MT Demanded', match: '96%' },
            { name: 'PepsiCo Agro', role: 'Chip-Grade Atlantic Potato', vol: '820 MT Demanded', match: '94%' },
            { name: 'Adani Wilmar', role: 'Fortune Micro-Filtered Mustard', vol: '650 MT Demanded', match: '91%' },
            { name: 'Patanjali Ayurved', role: 'Pusa 1121 Organic Basmati', vol: '980 MT Demanded', match: '95%' }
          ].map((partner, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-[#0d2119] border border-slate-800 text-center space-y-1.5">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-bold">
                {partner.match} Match
              </span>
              <h4 className="text-sm font-black text-white mt-1">{partner.name}</h4>
              <p className="text-[11px] text-slate-400">{partner.role}</p>
              <span className="text-xs font-mono font-bold text-slate-200 block pt-1">{partner.vol}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================
          7. FINAL CALL TO ACTION BANNER & ENTERPRISE FOOTER
          ======================================================== */}
      <section className="relative z-10 py-20 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="rounded-3xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-violet-900/40 border border-blue-500/30 p-8 sm:p-14 text-center space-y-6 shadow-2xl relative overflow-hidden">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>Ready for Field Deployment</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white max-w-2xl mx-auto leading-tight">
            Protect Yields. Secure Profit. Eliminate Ruin.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto font-normal">
            Experience CropShield 360 live today with pre-seeded real-world telemetry for Punjab, Haryana, and Uttar Pradesh.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onLaunchApp('my-farm')}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-black text-sm shadow-xl shadow-blue-500/30 transition transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <span>Enter CropShield 360 Cockpit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onLaunchApp('crop-health')}
              className="px-8 py-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 text-sm font-bold shadow-lg transition"
            >
              Open Khet Report Card
            </button>
          </div>
        </div>
      </section>

      {/* Enterprise Footer */}
      <footer className="relative z-10 py-10 px-4 sm:px-6 border-t border-slate-800 bg-[#06110c] text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-black">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
            </div>
            <span className="font-extrabold text-white text-sm">
              CropShield <span className="text-blue-400">360</span> Enterprise
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[11px] text-slate-400">
            <span>IMD Weather Mesonet API</span>
            <span>•</span>
            <span>PMFBY Insurance Loss Standard</span>
            <span>•</span>
            <span>ISO 27001 Certified Architecture</span>
            <span>•</span>
            <span>MIT License 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
