import React, { useState } from 'react';
import { FarmInsights } from './insights/PageInsights';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, 
  CloudRain, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Circle, 
  Building2, 
  TrendingUp, 
  Sparkles, 
  Beaker, 
  Compass, 
  ArrowRight,
  Sprout,
  Droplets,
  Wind,
  Thermometer,
  Layers,
  ChevronRight,
  ShieldAlert,
  ArrowUpRight,
  Calendar,
  DollarSign,
  Globe
} from 'lucide-react';

export default function MyFarmTodayView() {
  const { lang, t } = useLanguage();
  const { 
    weatherAlert, 
    actionItems, 
    toggleAction, 
    crops, 
    demands, 
    setActiveTab, 
    setIsDawaiModalOpen,
    setIsContractModalOpen,
    setActiveContractDeal,
    farmPhotos,
    setIsPhotoUploadModalOpen,
    deleteFarmPhoto
  } = useApp();

  const [actionFilter, setActionFilter] = useState('all'); // 'all', 'critical', 'dawai'

  // Filter matched demands
  const matchedDemands = demands.filter(d => 
    crops.some(c => d.cropName.toLowerCase().includes('wheat') && c.name.toLowerCase().includes('wheat'))
  );

  const filteredActions = actionItems.filter(item => {
    if (actionFilter === 'critical') return item.tag === 'Critical';
    if (actionFilter === 'dawai') return item.tag === 'Dawai Alert';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. HIGH-IMPACT EXECUTIVE HERO BANNER (DEEP FOREST GRADIENT)
          ======================================================== */}
      <div className="hero-navy-card p-6 sm:p-8">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Overall Health Score with Radial Gauge */}
          <div className="lg:col-span-4 flex items-center gap-5 border-b lg:border-b-0 lg:border-r border-blue-500/30 pb-6 lg:pb-0 lg:pr-6">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              {/* Circular SVG Gauge */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-200"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-blue-400 stroke-current"
                  strokeWidth="3.5"
                  strokeDasharray="84, 100"
                  strokeLinecap="round"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black text-white font-mono tracking-tight leading-none">84</span>
                <span className="text-[9px] uppercase font-bold text-blue-300 mt-0.5">/ 100</span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-300 text-[10px] font-bold uppercase tracking-wider">
                  {lang === 'hi' ? 'संतोषजनक स्थिति' : 'Optimal Health'}
                </span>
                <span className="text-blue-400 text-xs font-mono font-bold">+3.2% 7d</span>
              </div>
              <h2 className="text-lg font-extrabold text-white mt-1 leading-snug">
                {lang === 'hi' ? 'खेत समग्र स्वास्थ्य सूचकांक' : 'Overall Farm Health'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {lang === 'hi' ? '3 सक्रिय पार्सल • 24.5 एकड़ गेहूं व बासमती' : '3 Active Parcels • 24.5 Acres Wheat & Rice'}
              </p>
            </div>
          </div>

          {/* Middle: Real-Time Climate Threat Barometer */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-blue-500/30 pb-6 lg:pb-0 lg:pr-6 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5 uppercase tracking-wider">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                {lang === 'hi' ? 'सक्रिय मौसम जोखिम' : 'Active Climate Hazard'}
              </span>
              <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-rose-300 font-mono text-[10px] font-bold">
                {weatherAlert.riskScore}/100 {weatherAlert.severity} Risk
              </span>
            </div>

            <div className="bg-[#07130e]/80 border border-blue-500/20 rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Wind className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <span className="text-[11px] text-slate-400 block">{lang === 'hi' ? 'हवा की तीव्रता:' : 'Wind Gust Velocity:'}</span>
                  <span className="text-sm font-extrabold text-white font-mono">{weatherAlert.windSpeedKmh} km/h</span>
                </div>
              </div>
              <div className="h-8 w-px bg-emerald-800/60" />
              <div className="flex items-center gap-2.5">
                <CloudRain className="w-5 h-5 text-blue-400 shrink-0" />
                <div>
                  <span className="text-[11px] text-slate-400 block">{lang === 'hi' ? 'अनुमानित वर्षा:' : 'Forecasted Rain:'}</span>
                  <span className="text-sm font-extrabold text-white font-mono">{weatherAlert.expectedRainfallMm} mm / 36h</span>
                </div>
              </div>
            </div>

            <span className="text-[11px] text-slate-300 font-medium block">
              ⏱️ {lang === 'hi' ? 'कार्रवाई हेतु सुरक्षित विंडो: अगले 18 घंटे' : 'Critical Action Window: Next 18 hours'}
            </span>
          </div>

          {/* Right: Commercial Value & Demand Lock */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-3">
            <div>
              <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider block">
                {lang === 'hi' ? 'अनुबंधित कॉर्पोरेट खरीद मूल्य' : 'Secured Demand Valuation'}
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl sm:text-3xl font-black text-white font-mono">₹9,72,300</span>
                <span className="text-xs text-blue-400 font-bold bg-blue-950/60 px-2 py-0.5 rounded border border-blue-500/40">
                  420 Q Committed
                </span>
              </div>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                {lang === 'hi' ? 'आईटीसी एग्री करनाल केंद्र • शुद्ध मार्जिन +32.4%' : 'ITC Agri Procurement Hub • Net Margin +32.4%'}
              </span>
            </div>

            {/* Quick Hero Actions */}
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => setActiveTab('crop-health')}
                className="flex-1 px-3 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-sm"
              >
                <Compass className="w-4 h-4" />
                <span>{lang === 'hi' ? 'खेत रिपोर्ट' : 'Khet Report Card'}</span>
              </button>
              <button
                onClick={() => setIsDawaiModalOpen(true)}
                className="px-3 py-2 rounded-xl bg-[#0d2119]/10 hover:bg-[#0d2119]/20 text-white font-semibold text-xs border border-white/20 flex items-center gap-1.5 transition"
              >
                <Beaker className="w-3.5 h-3.5 text-amber-300" />
                <span>{lang === 'hi' ? 'दवा छिड़काव जांच' : 'Spray Check'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recovery Doctor prompt */}
      <div className="cs-dash-rx">
        <div className="flex items-center gap-4">
          <div className="cs-dash-rx-ic">🩺</div>
          <div>
            <h3>{lang === 'hi' ? 'फसल खराब हुई? पहले हिसाब देखो।' : 'Crop damaged? Check the math first.'}</h3>
            <p>{lang === 'hi' ? 'रिकवरी का खर्च, कितने दिन लगेंगे, और बचाना फायदेमंद है या नहीं — 30 सेकंड में।' : 'Recovery cost, days to recover, and whether saving it is worth the money — in 30 seconds.'}</p>
          </div>
        </div>
        <button type="button" className="cs-btn-primary" onClick={() => setActiveTab('recover-let-go')}>
          {lang === 'hi' ? 'रिकवरी डॉक्टर खोलें' : 'Open Recovery Doctor'} →
        </button>
      </div>

      {/* ========================================================
          NEW: 3D INTERACTIVE DIGITAL TWIN & CLIMATE SIMULATOR CALLOUT
          ======================================================== */}
      <div className="bg-gradient-to-r from-[#06291d] via-[#0d3f2e] to-[#041a12] rounded-2xl p-5 border border-blue-500/40 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 shadow-inner">
            <Globe className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-500/20 text-blue-300 border border-blue-500/40">
                Farm Health
              </span>
              <h3 className="font-extrabold text-base text-white">
                {lang === 'hi' ? 'खेत रिपोर्ट कार्ड व मौसम' : 'Khet Report Card & Weather'}
              </h3>
            </div>
            <p className="text-xs text-emerald-200/80 mt-1">
              {lang === 'hi' 
                ? 'हर खेत का रंग देखें — हरा ठीक, पीला ध्यान, लाल आज ही काम — और एक बटन से समाधान।' 
                : 'Every field in one colour — green fine, yellow watch, red act today — with a one-tap fix.'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setActiveTab('crop-health')}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg transition-transform active:scale-95 shrink-0"
        >
          <span>{lang === 'hi' ? 'रिपोर्ट कार्ड खोलें' : 'Open Report Card'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* ========================================================
          2. EXPLAINABLE AI DECISION INTELLIGENCE HUB (5-POINT FRAMEWORK)
          ======================================================== */}
      <div className="ai-insight-panel p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wide">
                {lang === 'hi' ? 'क्रॉपशील्ड व्याख्यात्मक एआई निर्णय समर्थन' : 'CropShield Explainable AI Decision Engine'}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === 'hi' ? 'मौसम + फसल विकास चरण + मिट्टी नमी पर आधारित सटीक सलाह' : 'Multi-modal prediction synthesized from IMD, GFS, and field sensors'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold text-blue-300 bg-blue-500/10 px-2.5 py-1 rounded-md border border-blue-500/30">
              Confidence: 91.4% (Ensemble Model)
            </span>
          </div>
        </div>

        {/* 5-Step Visual Framework Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-4 text-xs">
          {/* Step 1 */}
          <div className="p-3.5 rounded-xl bg-[#0d2119] border border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase font-extrabold text-slate-400 block mb-1 tracking-wider">
                1. {lang === 'hi' ? 'क्या हुआ है?' : 'WHAT HAPPENED?'}
              </span>
              <p className="font-bold text-white leading-snug">
                {weatherAlert.hazardType}
              </p>
            </div>
            <span className="text-[10px] text-slate-500 mt-2 block font-mono">
              {weatherAlert.windSpeedKmh} km/h wind • {weatherAlert.expectedRainfallMm}mm rain
            </span>
          </div>

          {/* Step 2 */}
          <div className="p-3.5 rounded-xl bg-[#0d2119] border border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase font-extrabold text-slate-400 block mb-1 tracking-wider">
                2. {lang === 'hi' ? 'यह क्यों महत्वपूर्ण है?' : 'WHY IT MATTERS?'}
              </span>
              <p className="text-slate-300 leading-snug">
                {lang === 'hi' 
                  ? 'गेहूं 92% परिपक्व है; भारी वर्षा व हवा से तना टूट (Lodging) सकता है।' 
                  : 'Wheat is 92% mature; wet soil + gusty wind causes root lodging and grain drop.'}
              </p>
            </div>
            <span className="text-[10px] text-amber-700 font-semibold mt-2 block">
              Stage: Day 112 (Grain Filling)
            </span>
          </div>

          {/* Step 3 */}
          <div className="p-3.5 rounded-xl bg-gradient-to-b from-amber-50/80 to-amber-50/30 border border-amber-300 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase font-extrabold text-amber-900 block mb-1 tracking-wider">
                3. {lang === 'hi' ? 'कितना गंभीर है?' : 'HOW SERIOUS?'}
              </span>
              <p className="font-bold text-amber-950 leading-snug">
                {lang === 'hi' 
                  ? `जोखिम स्तर ${weatherAlert.severity} (${weatherAlert.riskScore}/100)। ${weatherAlert.actionWindow}` 
                  : `${weatherAlert.severity} severity (${weatherAlert.riskScore}/100). ${weatherAlert.actionWindow}`}
              </p>
            </div>
            <span className="text-[10px] font-extrabold text-rose-700 mt-2 block">
              Potential Loss: ₹3.40 Lakh
            </span>
          </div>

          {/* Step 4 */}
          <div className="p-3.5 rounded-xl bg-gradient-to-b from-emerald-50/80 to-emerald-50/30 border border-blue-500/40 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase font-extrabold text-blue-300 block mb-1 tracking-wider">
                4. {lang === 'hi' ? 'किसान क्या करे?' : 'WHAT TO DO NOW?'}
              </span>
              <p className="font-extrabold text-white leading-snug">
                {lang === 'hi' 
                  ? 'जल निकासी नालियां खोलें, दवा छिड़काव रोकें और तैयार पार्सल की कटाई शीघ्र करें।' 
                  : 'Clear drainage furrows, withhold chemical spray, and schedule early combine harvest.'}
              </p>
            </div>
            <span className="text-[10px] font-bold text-blue-400 mt-2 block">
              3 Tasks Ready in Checklist
            </span>
          </div>

          {/* Step 5 */}
          <div className="p-3.5 rounded-xl bg-[#0d2119] border border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase font-extrabold text-slate-400 block mb-1 tracking-wider">
                5. {lang === 'hi' ? 'अपेक्षित परिणाम?' : 'EXPECTED OUTCOME?'}
              </span>
              <p className="text-slate-200 font-semibold leading-snug">
                {lang === 'hi' 
                  ? '₹3.40 लाख का नुकसान टलेगा और अनुबंध की ग्रेड A गुणवत्ता (नमी <12.5%) सुरक्षित रहेगी।' 
                  : 'Preserves ₹3.40 Lakh crop equity and guarantees corporate Grade A specification.'}
              </p>
            </div>
            <span className="text-[10px] text-blue-400 font-bold mt-2 block">
              ✓ Full Protection Delivered
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================
          3. SPLIT GRID: PRIORITIZED ACTION CHECKLIST & MARKETPLACE DEMANDS
          ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Prioritized Field Actions */}
        <div className="lg:col-span-7 surface-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <h3 className="font-extrabold text-sm text-white">
                  {t.today.whatToDoNow}
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'hi' 
                  ? 'खेत की सुरक्षा के लिए तात्कालिकता के आधार पर प्राथमिकता दी गई है' 
                  : 'Urgent field tasks ordered by time sensitivity and agronomic impact'}
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg text-[11px] font-bold">
              <button
                onClick={() => setActionFilter('all')}
                className={`px-2 py-0.5 rounded ${actionFilter === 'all' ? 'bg-[#0d2119] text-blue-400 shadow-xs' : 'text-slate-500'}`}
              >
                All ({actionItems.length})
              </button>
              <button
                onClick={() => setActionFilter('critical')}
                className={`px-2 py-0.5 rounded ${actionFilter === 'critical' ? 'bg-[#0d2119] text-rose-700 shadow-xs' : 'text-slate-500'}`}
              >
                Critical
              </button>
              <button
                onClick={() => setActionFilter('dawai')}
                className={`px-2 py-0.5 rounded ${actionFilter === 'dawai' ? 'bg-[#0d2119] text-amber-800 shadow-xs' : 'text-slate-500'}`}
              >
                Dawai
              </button>
            </div>
          </div>

          {/* Action Task List */}
          <div className="space-y-2.5">
            {filteredActions.map((action) => (
              <div
                key={action.id}
                onClick={() => toggleAction(action.id)}
                className={`p-3.5 rounded-xl border transition cursor-pointer flex items-start justify-between gap-3 ${
                  action.isCompleted
                    ? 'bg-slate-50 border-slate-800 opacity-60'
                    : action.tag === 'Critical'
                    ? 'bg-gradient-to-r from-rose-50/60 to-white border-rose-200 hover:border-rose-300'
                    : action.tag === 'Dawai Alert'
                    ? 'bg-gradient-to-r from-amber-50/60 to-white border-amber-200 hover:border-amber-300'
                    : 'bg-[#0d2119] hover:bg-slate-800 border-slate-800 shadow-xs'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button className="mt-0.5 text-blue-400 hover:scale-110 transition shrink-0">
                    {action.isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 fill-blue-500 text-white" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300" />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[9px] px-2 py-0.5 rounded font-extrabold uppercase tracking-wider ${
                        action.tag === 'Critical'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : action.tag === 'Dawai Alert'
                          ? 'bg-amber-100 text-amber-900 border border-amber-200'
                          : 'bg-emerald-100 text-blue-300 border border-blue-500/30'
                      }`}>
                        {action.tag}
                      </span>
                      <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1 font-semibold">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {action.urgency}
                      </span>
                    </div>

                    <h4 className={`text-xs font-bold leading-relaxed ${
                      action.isCompleted ? 'line-through text-slate-400' : 'text-white'
                    }`}>
                      {action.title}
                    </h4>

                    {action.estimatedCost > 0 && (
                      <span className="text-[11px] text-slate-500 block mt-1 font-mono">
                        {lang === 'hi' ? 'अनुमानित परिचालन लागत:' : 'Estimated Cost:'} ₹{action.estimatedCost}
                      </span>
                    )}
                  </div>
                </div>

                <span className={`text-[10px] font-bold px-2 py-1 rounded-lg shrink-0 ${
                  action.isCompleted 
                    ? 'bg-blue-500/20 text-blue-300' 
                    : 'bg-slate-100 text-slate-300'
                }`}>
                  {action.isCompleted ? t.today.completed : t.today.completeAction}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right 5 Cols: Demand-First Marketplace Contracts */}
        <div className="lg:col-span-5 surface-elevated p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-400" />
                <h3 className="font-extrabold text-sm text-white uppercase tracking-wide">
                  {lang === 'hi' ? 'सत्यापित कॉर्पोरेट मांग' : 'Verified Buyer Demands'}
                </h3>
              </div>
              <span className="text-[10px] font-bold text-blue-400 bg-emerald-100 px-2 py-0.5 rounded border border-blue-500/40">
                {matchedDemands.length} {lang === 'hi' ? 'मैच' : 'Matches'}
              </span>
            </div>

            <p className="text-xs text-slate-600 my-3 leading-relaxed">
              {lang === 'hi' 
                ? 'कंपनियों ने यह खरीद मांग पहले से दर्ज की है। सीधे जुड़कर बिना बिचौलियों के गारंटीड भाव प्राप्त करें:' 
                : 'Corporates declared these purchase requirements upfront. Lock in prices before harvest:'}
            </p>

            {/* Demand Cards List */}
            <div className="space-y-3">
              {matchedDemands.slice(0, 2).map((demand) => (
                <div key={demand.id} className="p-3.5 rounded-xl bg-[#f7faf8] border border-[#d2e4da] space-y-2 hover:border-blue-400 transition">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-white">{demand.buyerName}</span>
                    <span className="text-[10px] font-extrabold text-blue-400 bg-emerald-100 px-2 py-0.5 rounded border border-blue-500/40">
                      96% AI Match
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600">
                    Needs: <strong>{demand.requiredQuantityQuintals} Q {demand.cropName}</strong> ({demand.qualityGrade})
                  </p>

                  <div className="flex items-center justify-between text-xs font-mono font-bold text-blue-300 pt-1.5 border-t border-[#dce9e1]">
                    <span className="text-sm font-black text-blue-400">₹{demand.priceRangeMax - 30} <span className="text-[10px] font-normal text-slate-500">/ Quintal</span></span>
                    <button
                      onClick={() => {
                        setActiveContractDeal({
                          id: `CS360-DEAL-${Date.now().toString().slice(-4)}`,
                          buyerName: demand.buyerName,
                          cropName: demand.cropName,
                          qualityGrade: demand.qualityGrade,
                          offeredQuantity: 420,
                          offeredPrice: demand.priceRangeMax - 30,
                          deliveryLocation: demand.deliveryLocation,
                          deliveryDate: demand.requiredByDate,
                          farmerName: 'Sardar Ram Singh',
                          farmerLocation: 'Village Taraori, Karnal, Haryana',
                          paymentTerms: demand.paymentTerms
                        });
                        setIsContractModalOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] transition shadow-xs flex items-center gap-1"
                    >
                      <span>{lang === 'hi' ? 'अनुबंध बनाएं' : 'Generate Contract'}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Collective Group Selling Progress Bar */}
            <div className="mt-4 p-3 rounded-xl bg-[#edf5f0] border border-[#d1e5d9] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span>{lang === 'hi' ? 'सामूहिक बिक्री पूल (तरावड़ी):' : 'Collective Selling Pool:'}</span>
                <span className="font-mono text-blue-400 font-extrabold">420 / 1,000 Q</span>
              </div>
              <div className="w-full bg-[#d2e5d9] h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full rounded-full" style={{ width: '42%' }} />
              </div>
              <span className="text-[10px] text-slate-500 block">
                {lang === 'hi' ? '580 क्विंटल शेष • 1,000 क्विंटल होने पर ₹30/क्विंटल अतिरिक्त बोनस' : '580 Q needed to unlock bulk corporate rate (+₹30/Q)'}
              </span>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('marketplace')}
            className="w-full py-2.5 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white text-xs font-extrabold transition flex items-center justify-center gap-1.5 shadow-xs mt-3"
          >
            <span>{lang === 'hi' ? 'पूरा कॉर्पोरेट बाज़ार खोलें' : 'View All Marketplace Demands'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ========================================================
          4. PARCEL STATUS MATRIX & 3D DRONE QUICK TELEMETRY
          ======================================================== */}
      <div className="surface-card p-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sprout className="w-4 h-4 text-blue-400 dark:text-blue-400" />
            <h3 className="font-extrabold text-sm text-white dark:text-white uppercase tracking-wide">
              {lang === 'hi' ? 'खेत पार्सल स्थिति एवं फसल निगरानी' : 'Field Parcels & Crop Health Status'}
            </h3>
          </div>
          <button
            onClick={() => setActiveTab('crop-health')}
            className="text-xs font-bold text-blue-400 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            <span>{lang === 'hi' ? 'खेत रिपोर्ट कार्ड →' : 'Khet Report Card →'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-4 text-xs">
          {crops.map((crop) => (
            <div key={crop.id} className="p-3.5 rounded-xl bg-[#0d2119] dark:bg-slate-900/90 border border-[#d6e5dc] dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-white dark:text-white text-xs">{crop.name}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-slate-900 text-blue-300 dark:text-blue-300 font-bold text-[10px] border border-blue-500/40 dark:border-slate-800">
                  {crop.stage}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                <span>{crop.acres} Acres</span>
                <span>Exp Yield: {crop.expectedYield} Q</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">{lang === 'hi' ? 'स्वास्थ्य सूचकांक:' : 'NDVI Vigor:'}</span>
                <span className="font-bold text-blue-400 dark:text-blue-400 font-mono">0.76 (Healthy)</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================
          5. REAL FARM & CROP FIELD INSPECTION PHOTO GALLERY
          ======================================================== */}
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600/20 text-blue-400 dark:text-blue-400 flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-white dark:text-white">
                {lang === 'hi' ? 'खेत एवं फसल निरीक्षण फोटो गैलरी' : 'Farm & Field Inspection Photo Gallery'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'hi' 
                  ? 'खेत के विभिन्न हिस्सों, मिट्टी की नमी, मेड़ व पत्तियों की वास्तविक तस्वीरें सहेजें' 
                  : 'Document real parcel conditions, soil drainage, leaf diagnostics & stubble retention'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => setIsPhotoUploadModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
              <span>{lang === 'hi' ? '+ नया खेत फोटो जोड़ें' : '+ Upload Field Photo'}</span>
            </button>
          </div>
        </div>

        {/* Photo Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {farmPhotos.map((photo) => (
            <div 
              key={photo.id}
              className="rounded-2xl border border-slate-800 dark:border-slate-800 bg-[#0d2119] dark:bg-slate-900 overflow-hidden shadow-xs hover:border-blue-500/50 transition group"
            >
              <div className="relative h-44 w-full bg-slate-950 overflow-hidden">
                <img 
                  src={photo.imageUrl} 
                  alt={photo.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md text-[10px] font-bold text-blue-300 border border-blue-500/30">
                  {photo.parcel}
                </span>
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-slate-900/85 backdrop-blur-md text-[10px] font-bold text-emerald-200 border border-blue-500/40">
                  {photo.category}
                </span>
                <span className="absolute bottom-2 left-2.5 text-[10px] text-white/90 font-mono bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs">
                  {photo.timestamp}
                </span>
              </div>

              <div className="p-4 space-y-2 text-xs">
                <h4 className="font-bold text-white dark:text-white leading-snug line-clamp-1">
                  {photo.title}
                </h4>
                
                <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {photo.notes}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-blue-400 dark:text-blue-400 bg-emerald-50 dark:bg-blue-950/60 px-2 py-0.5 rounded border border-blue-500/30 dark:border-slate-800">
                    {photo.diagnosticResult}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveTab('disease-scanner')}
                      className="text-[11px] font-bold text-blue-400 dark:text-blue-400 hover:underline flex items-center gap-0.5"
                      title="Run AI Neural Scan"
                    >
                      <span>AI Scan</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => deleteFarmPhoto(photo.id)}
                      className="text-[11px] text-slate-400 hover:text-rose-500"
                      title="Delete Photo Record"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <FarmInsights />
    </div>
  );
}
