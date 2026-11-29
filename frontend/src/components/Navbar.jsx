import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  CloudRain, 
  Mic, 
  PhoneCall, 
  Trophy, 
  User, 
  UserCheck,
  Building2, 
  ShieldAlert,
  Sprout,
  Scale,
  ShoppingBag,
  BookOpen,
  Wrench,
  Users,
  Scan,
  Compass
} from 'lucide-react';

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const { 
    activeTab, 
    setActiveTab, 
    setIsEmergencyModalOpen,
    setIsVoiceModalOpen,
    weatherAlert,
    farmerPoints
  } = useApp();

  const { currentUser, isAuthenticated, setIsAuthModalOpen } = useAuth();

  const navItems = [
    { id: 'my-farm', label: t.nav.myFarm, icon: Sprout },
    { id: 'climate-risk', label: t.nav.climateRisk, icon: CloudRain },
    { id: 'disease-scanner', label: t.nav.diseaseScanner, icon: Scan, badge: 'AI Doctor' },
    { id: 'farming-guide', label: t.nav.farmingGuide, icon: Compass },
    { id: 'recover-let-go', label: t.nav.recoverLetGo, icon: Scale, badge: 'Decision' },
    { id: 'marketplace', label: t.nav.marketplace, icon: ShoppingBag, badge: 'Demand' },
    { id: 'kheti-khata', label: t.nav.khetiKhata, icon: BookOpen },
    { id: 'krishi-seva', label: t.nav.krishiSeva, icon: Wrench },
    { id: 'community', label: t.nav.community, icon: Users }
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/40">
      {/* Top Utility Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 border-b border-slate-800/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left: Weather Hazard Quick Ticker */}
        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
          </span>
          <span className="font-semibold text-red-400 uppercase tracking-wide">
            {weatherAlert.severity} {lang === 'hi' ? 'जोखिम चेतावनी' : 'HAZARD'}:
          </span>
          <span className="text-slate-300 truncate max-w-xs sm:max-w-md font-medium">
            {weatherAlert.hazardType} ({weatherAlert.actionWindow})
          </span>
        </div>

        {/* Right: Eco-Points, Profile Login & Pure Languages */}
        <div className="flex items-center gap-3">
          {/* Krishi Ratna Eco-Points */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 border border-emerald-700/50 text-blue-400 font-medium">
            <Trophy className="w-3.5 h-3.5 text-yellow-400" />
            <span>{farmerPoints} Pts</span>
          </div>

          {/* User Profile / Login Drawer Button */}
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition"
          >
            <UserCheck className="w-3.5 h-3.5 text-blue-400" />
            <span className="max-w-[120px] truncate">{currentUser.name.split(' ')[0]}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          </button>

          {/* Pure Language Switcher (Only Pure English & Pure Hindi) */}
          <div className="flex rounded-lg bg-slate-900 p-0.5 border border-slate-800">
            <button
              onClick={() => setLang('hi')}
              className={`px-3 py-0.5 rounded text-[11px] font-bold transition ${
                lang === 'hi' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-3 py-0.5 rounded text-[11px] font-bold transition ${
                lang === 'en' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        {/* Brand Logo & Mission */}
        <div 
          onClick={() => setActiveTab('my-farm')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-green-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition">
            <ShieldCheck className="w-6 h-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1">
                CropShield <span className="text-blue-400">360</span>
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30">
                PRO AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Global Action Tools: Voice Copilot & Emergency SOS */}
        <div className="flex items-center gap-2.5">
          {/* Voice Copilot Button */}
          <button
            onClick={() => setIsVoiceModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium text-xs shadow-md shadow-emerald-600/30 transition transform hover:-translate-y-0.5"
          >
            <Mic className="w-4 h-4 animate-bounce" />
            <span className="hidden md:inline">{t.nav.voiceAssistant}</span>
          </button>

          {/* Emergency SOS Red Button */}
          <button
            onClick={() => setIsEmergencyModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold text-xs shadow-md shadow-red-600/30 transition transform hover:-translate-y-0.5 animate-pulse"
          >
            <PhoneCall className="w-4 h-4" />
            <span className="hidden sm:inline">{t.nav.emergencySos}</span>
            <span className="sm:hidden">SOS</span>
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-900 overflow-x-auto scrollbar-none">
        <div className="flex space-x-1 sm:space-x-2 py-2 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded font-semibold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    {item.badge}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-500 rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
