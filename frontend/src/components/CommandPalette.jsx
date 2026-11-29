import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, CornerDownLeft, Siren, Mic, FlaskConical, MessageSquareText, RefreshCw, Languages, Download, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

const SECTIONS = [
  ['crop-advisor', 'Crop Advisor (Risk · Plan · Recovery)', 'फसल सलाहकार जोखिम योजना'],
  ['my-farm', 'Farm Cockpit & Today', 'खेत अवलोकन'],
  ['action-planner', 'Today Action Planner', 'आज की कार्य योजना'],
  ['crop-health', 'Khet Report Card — farm health', 'खेत रिपोर्ट कार्ड सेहत'],
  ['disease-scanner', 'AI Disease Detection', 'फसल डॉक्टर रोग'],
  ['farming-guide', 'Sowing to Harvest Guide', 'बुवाई कटाई गाइड'],
  ['climate-risk', 'Weather & Climate Risk', 'मौसम जोखिम'],
  ['damage-report', 'Guided Damage Report', 'फसल क्षति रिपोर्ट बीमा'],
  ['recover-let-go', 'Recovery Doctor — recover or let go', 'फसल रिकवरी डॉक्टर — बचाएं या छोड़ें'],
  ['marketplace', 'Demand Marketplace', 'बाज़ार मांग'],
  ['company-dashboard', 'Corporate Buyer Hub', 'कॉर्पोरेट खरीदार'],
  ['kheti-khata', 'Farm Ledger & Mandi', 'बहीखाता मंडी'],
  ['krishi-seva', 'Machinery, Labor & Loans', 'मशीनरी श्रम ऋण'],
  ['community', 'Kisan Chaupal & Community', 'किसान चौपाल'],
  ['admin-portal', 'Platform Operations Admin', 'प्रशासन'],
  ['sentinel', 'Sentinel Threat Forecast', 'खतरा पूर्वानुमान'],
  ['threat-radar', 'Neighbourhood Threat Radar', 'खतरा रडार'],
  ['proofbook', 'ProofBook Evidence', 'प्रूफबुक'],
  ['input-guardian', 'Input Guardian', 'दवाई सुरक्षा'],
  ['waterwise', 'WaterWise Irrigation', 'सिंचाई'],
  ['harvest-learning', 'Learning from Harvest', 'फसल से सीख']
];

export default function CommandPalette() {
  const { setActiveTab, setIsEmergencyModalOpen, setIsVoiceModalOpen, setIsDawaiModalOpen, setIsSmsModalOpen, refreshWeather, toast, exportData, exportLedgerCsv, resetDemoData } = useApp();
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef(null);

  const items = useMemo(() => {
    const all = [
      ...SECTIONS.map(([id, en, hi]) => ({ key: id, label: lang === 'hi' ? hi : en, hint: 'Go to', search: `${en} ${hi}`, run: () => setActiveTab(id) })),
      { key: 'sos', label: lang === 'hi' ? 'आपातकालीन SOS' : 'Emergency SOS', hint: 'Action', icon: Siren, search: 'sos emergency help', run: () => setIsEmergencyModalOpen(true) },
      { key: 'voice', label: lang === 'hi' ? 'वॉइस सहायक' : 'Voice Copilot', hint: 'Action', icon: Mic, search: 'voice assistant bolo', run: () => setIsVoiceModalOpen(true) },
      { key: 'dawai', label: lang === 'hi' ? 'दवाई सुरक्षा जांच' : 'Dawai Spray Safety', hint: 'Action', icon: FlaskConical, search: 'spray pesticide dawai', run: () => setIsDawaiModalOpen(true) },
      { key: 'sms', label: lang === 'hi' ? 'SMS अलर्ट' : 'SMS Alerts', hint: 'Action', icon: MessageSquareText, search: 'sms alert', run: () => setIsSmsModalOpen(true) },
      { key: 'weather', label: lang === 'hi' ? 'मौसम रिफ्रेश करें' : 'Refresh live weather', hint: 'Action', icon: RefreshCw, search: 'weather refresh live', run: () => { refreshWeather(); toast('Refreshing weather… / मौसम अपडेट हो रहा है', 'info'); } },
      { key: 'csv', label: lang === 'hi' ? 'खाता Excel/CSV में डाउनलोड करें' : 'Export ledger as CSV (Excel)', hint: 'Export', icon: FileSpreadsheet, search: 'export ledger csv excel khata download', run: exportLedgerCsv },
      { key: 'backup', label: lang === 'hi' ? 'पूरा डेटा बैकअप डाउनलोड करें' : 'Download full data backup (JSON)', hint: 'Export', icon: Download, search: 'backup export data json download', run: exportData },
      { key: 'reset', label: lang === 'hi' ? 'डेमो डेटा रीसेट करें' : 'Reset demo data', hint: 'Danger', icon: RotateCcw, search: 'reset demo data clear', run: () => { if (window.confirm('Reset all local data to demo defaults? / सारा लोकल डेटा रीसेट करें?')) resetDemoData(); } },
      { key: 'lang', label: lang === 'hi' ? 'Switch to English' : 'हिन्दी में बदलें', hint: 'Language', icon: Languages, search: 'language hindi english bhasha', run: () => setLang(lang === 'hi' ? 'en' : 'hi') }
    ];
    const s = q.trim().toLowerCase();
    return s ? all.filter(i => i.search.toLowerCase().includes(s) || i.label.toLowerCase().includes(s)) : all;
  }, [q, lang, setActiveTab, setIsEmergencyModalOpen, setIsVoiceModalOpen, setIsDawaiModalOpen, setIsSmsModalOpen, refreshWeather, toast, setLang, exportData, exportLedgerCsv, resetDemoData]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(o => !o); }
      else if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const onOpen = () => setOpen(true);
    window.addEventListener('cs360:palette', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('cs360:palette', onOpen); };
  }, []);

  useEffect(() => { if (open) { setQ(''); setIdx(0); setTimeout(() => inputRef.current?.focus(), 30); } }, [open]);
  useEffect(() => setIdx(0), [q]);

  const run = (item) => { if (!item) return; setOpen(false); item.run(); };
  const onInputKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx(i => Math.min(i + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx(i => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(items[idx]); }
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center pt-[12vh] px-4 bg-slate-900/50 backdrop-blur-sm" onMouseDown={() => setOpen(false)}>
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden cs-pop" onMouseDown={e => e.stopPropagation()} role="dialog" aria-label="Command palette">
        <div className="flex items-center gap-3 px-4 border-b border-slate-100">
          <Search className="w-5 h-5 text-slate-400" />
          <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} onKeyDown={onInputKey}
            placeholder={lang === 'hi' ? 'कहीं भी जाएं या कार्य खोजें…' : 'Jump to any section or action…'}
            className="flex-1 py-4 outline-none text-sm font-semibold text-slate-900 bg-transparent placeholder:text-slate-400" />
          <kbd className="text-[10px] font-bold text-slate-400 border border-slate-200 rounded px-1.5 py-0.5">ESC</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {items.length === 0 && <li className="p-6 text-center text-sm text-slate-400">No results</li>}
          {items.map((it, i) => {
            const Icon = it.icon;
            return (
              <li key={it.key}>
                <button onClick={() => run(it)} onMouseEnter={() => setIdx(i)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm font-semibold transition ${i === idx ? 'bg-indigo-50 text-indigo-900' : 'text-slate-700'}`}>
                  {Icon ? <Icon className="w-4 h-4 text-indigo-600" /> : <span className="w-4" />}
                  <span className="flex-1">{it.label}</span>
                  <span className="text-[10px] uppercase tracking-wide text-slate-400">{it.hint}</span>
                  {i === idx && <CornerDownLeft className="w-3.5 h-3.5 text-indigo-600" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
