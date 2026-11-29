import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { EMERGENCY_CONTACTS } from '../data/mockData';
import { 
  X, 
  PhoneCall, 
  AlertTriangle, 
  MapPin, 
  ShieldAlert, 
  HeartPulse, 
  Phone, 
  ExternalLink 
} from 'lucide-react';

export default function EmergencySOSModal() {
  const { lang } = useLanguage();
  const { isEmergencyModalOpen, setIsEmergencyModalOpen } = useApp();

  if (!isEmergencyModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-[#0d2119] rounded-3xl border border-rose-200 p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-rose-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                {lang === 'hi' ? 'खेती आपातकालीन सहायता (SOS)' : 'Kheti Emergency SOS & Rescue'}
              </h3>
              <p className="text-xs text-rose-700 font-medium">
                {lang === 'hi' ? '24x7 सत्यापित सरकारी हेल्पलाइन एवं चिकित्सा सहायता' : 'Verified 24x7 National Helplines & Medical Dispatch'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsEmergencyModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-300 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current GPS Coordinates Banner for Emergency Dispatch */}
        <div className="my-4 p-3 rounded-2xl bg-slate-50 border border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
            <div>
              <span className="text-[11px] text-slate-500 block font-medium">
                {lang === 'hi' ? 'आपका वर्तमान खेत स्थान (राहत दल या एम्बुलेंस को बताएं):' : 'Your Farm GPS Coordinates (Share with emergency team):'}
              </span>
              <span className="font-mono text-white font-bold">29.6857° N, 76.9905° E • Village Taraori, Karnal, Haryana</span>
            </div>
          </div>
        </div>

        {/* Helplines List */}
        <div className="space-y-2.5">
          {EMERGENCY_CONTACTS.map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-2xl bg-[#0d2119] hover:bg-rose-50/50 border border-slate-800 hover:border-rose-300 flex items-center justify-between gap-3 transition"
            >
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  {item.name}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {item.type}
                </p>
                <span className="text-xs font-mono font-extrabold text-rose-700 block mt-1">
                  {item.number}
                </span>
              </div>

              <a
                href={`tel:${item.number.replace(/[^0-9+]/g, '')}`}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{lang === 'hi' ? 'कॉल करें' : 'Call Now'}</span>
              </a>
            </div>
          ))}
        </div>

        {/* Footer Guidance */}
        <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
          <span>{lang === 'hi' ? '* सभी टोल-फ्री नंबर बिना मोबाइल बैलेंस के काम करते हैं' : '* All toll-free helplines work with zero mobile balance'}</span>
          <button
            onClick={() => setIsEmergencyModalOpen(false)}
            className="text-slate-300 hover:text-white font-semibold"
          >
            {lang === 'hi' ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
