import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { DAWAI_DIRECTORY } from '../data/mockData';
import { 
  X, 
  AlertTriangle, 
  Wind, 
  CloudRain, 
  ShieldCheck, 
  AlertOctagon, 
  CheckCircle2, 
  Beaker, 
  Droplets,
  HelpCircle,
  ShieldAlert
} from 'lucide-react';

export default function DawaiSafetyModal() {
  const { lang } = useLanguage();
  const { isDawaiModalOpen, setIsDawaiModalOpen, weatherAlert } = useApp();
  const [selectedChem, setSelectedChem] = useState(DAWAI_DIRECTORY[0]);

  if (!isDawaiModalOpen) return null;

  const isSafeWind = weatherAlert.windSpeedKmh <= selectedChem.maxSafeWindSpeed;
  const isSafeRain = weatherAlert.forecastWindowHours >= selectedChem.minRainfastHours && weatherAlert.expectedRainfallMm < 10;
  const isOverallSafe = isSafeWind && isSafeRain;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-[#0d2119] border border-slate-800 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Beaker className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {lang === 'hi' ? 'मौसम-आधारित कीटनाशक छिड़काव सुरक्षा परीक्षक' : 'Weather-Based Dawai & Spray Safety Advisory'}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === 'hi' ? 'दवा के धुलने और हवा में बहने से होने वाले आर्थिक नुकसान से बचें' : 'Prevent costly chemical washouts, spray drift hazards, and pollinator poisoning'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsDawaiModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-300 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real-Time Live Weather Check Barometer */}
        <div className="my-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-800">
            <span className="text-slate-500 block text-[11px] font-medium">{lang === 'hi' ? 'हवा की गति:' : 'Wind Speed:'}</span>
            <div className="flex items-center gap-1.5 mt-1">
              <Wind className="w-4 h-4 text-rose-600" />
              <span className="font-extrabold text-sm text-rose-700">{weatherAlert.windSpeedKmh} km/h</span>
            </div>
            <span className="text-[10px] text-rose-600 font-semibold block mt-0.5">{lang === 'hi' ? 'अति तीव्र (अधिकतम 12)' : 'Too Gusty (Max 12)'}</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-800">
            <span className="text-slate-500 block text-[11px] font-medium">{lang === 'hi' ? 'वर्षा खिड़की:' : 'Rain Window:'}</span>
            <div className="flex items-center gap-1.5 mt-1">
              <CloudRain className="w-4 h-4 text-amber-600" />
              <span className="font-extrabold text-sm text-amber-700">{lang === 'hi' ? '36 घंटे में बारिश' : 'Rain in 36h'}</span>
            </div>
            <span className="text-[10px] text-amber-600 font-semibold block mt-0.5">{weatherAlert.expectedRainfallMm}mm {lang === 'hi' ? 'भारी वर्षा' : 'Heavy Rain'}</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-800">
            <span className="text-slate-500 block text-[11px] font-medium">{lang === 'hi' ? 'तापमान:' : 'Temperature:'}</span>
            <span className="font-extrabold text-sm text-slate-200 block mt-1">{weatherAlert.temperatureC}°C</span>
            <span className="text-[10px] text-blue-400 font-semibold block mt-0.5">{lang === 'hi' ? 'सामान्य वाष्पीकरण' : 'Normal Evaporation'}</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-800">
            <span className="text-slate-500 block text-[11px] font-medium">{lang === 'hi' ? 'सापेक्ष आर्द्रता:' : 'Relative Humidity:'}</span>
            <span className="font-extrabold text-sm text-blue-700 block mt-1">{weatherAlert.humidityPercent}%</span>
            <span className="text-[10px] text-blue-600 font-semibold block mt-0.5">{lang === 'hi' ? 'उच्च आर्द्रता' : 'High Saturation'}</span>
          </div>
        </div>

        {/* Main Verdict Card */}
        <div className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
          isOverallSafe 
            ? 'bg-blue-950/20 border-blue-500/30 text-emerald-950' 
            : 'bg-rose-50 border-rose-200 text-rose-950'
        }`}>
          {isOverallSafe ? (
            <CheckCircle2 className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
          ) : (
            <AlertOctagon className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div>
            <h4 className="text-sm font-bold tracking-wide uppercase">
              {isOverallSafe 
                ? (lang === 'hi' ? 'छिड़काव सुरक्षित खिड़की उपलब्ध है' : 'Safe Spray Window Available') 
                : (lang === 'hi' ? 'चेतावनी: छिड़काव तुरंत रोकें (HOLD SPRAY)' : 'CRITICAL WARNING: HOLD SPRAY')}
            </h4>
            <p className="text-xs mt-1 leading-relaxed text-slate-300">
              {isOverallSafe 
                ? (lang === 'hi' ? 'मौसम की स्थितियां सुरक्षित सीमा में हैं। छिड़काव के समय सुरक्षात्मक पीपीई किट अवश्य पहनें।' : 'Weather conditions meet safety parameters. Ensure protective gear is worn during application.')
                : (lang === 'hi' 
                    ? `हवा की गति (${weatherAlert.windSpeedKmh} किमी/घंटा) सुरक्षित सीमा (${selectedChem.maxSafeWindSpeed} किमी/घंटा) से काफी अधिक है। आज छिड़काव करने पर दवा उड़कर नष्ट हो जाएगी और बारिश से धुल जाएगी।` 
                    : `Wind speed (${weatherAlert.windSpeedKmh} km/h) is far above the safe limit of ${selectedChem.maxSafeWindSpeed} km/h. Spraying today will cause massive droplet drift into neighboring areas and 100% loss of chemical efficacy before rain.`)}
            </p>
          </div>
        </div>

        {/* Chemical Selector */}
        <div className="mt-5">
          <label className="text-xs font-semibold text-slate-300 block mb-2">
            {lang === 'hi' ? 'परीक्षण हेतु दवाई या कीटनाशक चुनें:' : 'Select Chemical / Fungicide / Pesticide to Test:'}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {DAWAI_DIRECTORY.map((chem) => (
              <button
                key={chem.id}
                onClick={() => setSelectedChem(chem)}
                className={`p-3 rounded-xl border text-left transition ${
                  selectedChem.id === chem.id
                    ? 'bg-blue-950/20 border-blue-500 text-emerald-950 shadow-xs'
                    : 'bg-[#0d2119] border-slate-800 text-slate-600 hover:border-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="font-bold block text-white">{chem.tradeName}</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">{chem.targetDisease}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Chemical Detailed Specifications */}
        <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-800 text-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <span className="font-semibold text-slate-300">{lang === 'hi' ? 'अनुशंसित मात्रा:' : 'Recommended Dosage:'}</span>
            <span className="font-bold text-blue-400">{selectedChem.safeDosagePerAcre}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <span className="font-semibold text-slate-300">{lang === 'hi' ? 'वर्षा अवरोधक समय:' : 'Rainfast Requirement:'}</span>
            <span className="font-bold text-amber-700">{lang === 'hi' ? `छिड़काव के बाद कम से कम ${selectedChem.minRainfastHours} घंटे सूखा रहना आवश्यक` : `Must remain dry for ${selectedChem.minRainfastHours} hours`}</span>
          </div>

          <div>
            <span className="font-semibold text-slate-300 block mb-1">{lang === 'hi' ? 'आवश्यक व्यक्तिगत सुरक्षा उपकरण (PPE):' : 'Required Safety PPE Gear:'}</span>
            <div className="flex flex-wrap gap-1.5">
              {selectedChem.ppeRequired.map((gear, idx) => (
                <span key={idx} className="px-2.5 py-1 rounded-lg bg-[#0d2119] border border-slate-800 text-slate-300 text-[11px] font-medium">
                  🛡️ {gear}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
            <span className="font-bold block mb-0.5">🐝 {lang === 'hi' ? 'मधुमक्खी एवं पर्यावरण सुरक्षा चेतावनी:' : 'Pollinator & Aquatic Safety Warning:'}</span>
            {selectedChem.ecoToxicity}
          </div>
        </div>

        {/* Close Button */}
        <div className="mt-5 flex justify-end">
          <button
            onClick={() => setIsDawaiModalOpen(false)}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs transition"
          >
            {lang === 'hi' ? 'बंद करें' : 'Close Advisory'}
          </button>
        </div>
      </div>
    </div>
  );
}
