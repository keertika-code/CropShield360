import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { 
  CloudRain, 
  Wind, 
  Thermometer, 
  Droplets, 
  ShieldAlert, 
  AlertTriangle, 
  Beaker, 
  Send, 
  Layers, 
  Sparkles, 
  CheckCircle2, 
  Clock
} from 'lucide-react';

export default function ClimateRiskView() {
  const { lang, t } = useLanguage();
  const { weatherAlert, setIsDawaiModalOpen, setIsSmsModalOpen } = useApp();

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. HEADER BANNER
          ======================================================== */}
      <div className="hero-navy-card p-6">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CloudRain className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {t.risk.title}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500 text-slate-950 uppercase tracking-wider">
                GFS + IMD Ensemble Engine
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              {t.risk.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDawaiModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md transition"
            >
              <Beaker className="w-4 h-4 text-slate-950" />
              <span>{t.risk.checkSafetyBtn}</span>
            </button>

            <button
              onClick={() => setIsSmsModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-1.5 transition"
            >
              <Send className="w-3.5 h-3.5 text-blue-300" />
              <span>{lang === 'hi' ? '2G SMS सिमुलेशन' : 'Simulate 2G SMS'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          2. RADIAL GAUGE vs EXPLAINABLE DRIVERS
          ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 4 Cols: Vulnerability Score Radial Gauge */}
        <div className="lg:col-span-4 surface-elevated p-6 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
            {t.risk.gaugeTitle}
          </span>

          <div className="relative w-48 h-48 flex items-center justify-center my-3">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="#eef4f0"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="#d97706"
                strokeWidth="10"
                strokeDasharray="264"
                strokeDashoffset={264 - (264 * weatherAlert.riskScore) / 100}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>

            {/* Readout */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-amber-900 font-mono tracking-tight">
                {weatherAlert.riskScore}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-400">out of 100</span>
              <span className="mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-950 border border-amber-300">
                {weatherAlert.severity} {lang === 'hi' ? 'जोखिम' : 'Risk'}
              </span>
            </div>
          </div>

          <span className="text-xs text-slate-600 mt-2 font-medium">
            AI Ensemble Confidence: <strong className="text-emerald-800 font-bold">{weatherAlert.confidence}%</strong> (IMD + GFS)
          </span>
        </div>

        {/* Right 8 Cols: Transparent Explainable Drivers */}
        <div className="lg:col-span-8 surface-card p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-700" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">
                  {lang === 'hi' ? 'पारदर्शी जोखिम आकलन के वैज्ञानिक आधार' : 'Explainable Hazard Drivers & Modeling Factors'}
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-mono font-semibold">
                Model: GFS-Agro-Ensemble-v3
              </span>
            </div>

            <div className="space-y-2.5 mt-3.5">
              {weatherAlert.triggerFactors.map((factor, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-[#f7faf8] border border-[#d2e4da] flex items-start gap-2.5 text-xs text-slate-800 font-medium shadow-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{factor}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Environmental Readout Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200 text-xs">
            <div className="metric-tile">
              <span className="text-[10px] text-slate-500 block font-semibold">Ambient Temp</span>
              <span className="font-black text-slate-900 text-base mt-0.5 block">{weatherAlert.temperatureC}°C</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 shadow-xs">
              <span className="text-[10px] text-amber-900 block font-bold">Wind Gust Velocity</span>
              <span className="font-black text-amber-950 text-base mt-0.5 block">{weatherAlert.windSpeedKmh} km/h</span>
            </div>
            <div className="metric-tile">
              <span className="text-[10px] text-slate-500 block font-semibold">Relative Humidity</span>
              <span className="font-black text-blue-800 text-base mt-0.5 block">{weatherAlert.humidityPercent}%</span>
            </div>
            <div className="metric-tile">
              <span className="text-[10px] text-slate-500 block font-semibold">Expected Rainfall</span>
              <span className="font-black text-slate-900 text-base mt-0.5 block">{weatherAlert.expectedRainfallMm} mm</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
