import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Menu, 
  Search, 
  Bell, 
  Mic, 
  PhoneCall, 
  CloudRain, 
  Globe, 
  CheckCircle2, 
  Clock,
  Sparkles,
  Beaker,
  ShieldAlert,
  Moon,
  Sun,
  MapPin,
  Compass,
  UserCheck
} from 'lucide-react';

export default function Header({ setIsMobileOpen }) {
  const { lang, setLang, t } = useLanguage();
  const { 
    activeTab, 
    weatherAlert, 
    setIsEmergencyModalOpen, 
    setIsVoiceModalOpen,
    setIsDawaiModalOpen,
    farmLocation,
    requestLocationPermission
  } = useApp();
  const { currentUser, setIsAuthModalOpen, isAuthenticated } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();

  // Page titles map
  const pageTitles = {
    'my-farm': { title: lang === 'hi' ? 'खेत कॉकपिट एवं अवलोकन' : 'Farm Overview & Cockpit', category: 'Core Platform' },
    '3d-digital-twin': { title: lang === 'hi' ? 'खेत रिपोर्ट कार्ड' : 'Khet Report Card', category: 'Live Farm' },
    'crop-health': { title: lang === 'hi' ? 'खेत रिपोर्ट कार्ड' : 'Khet Report Card', category: 'Live Farm' },
    'disease-scanner': { title: lang === 'hi' ? 'एआई पत्ती रोग विज़न स्कैनर' : 'AI Disease Vision Scanner', category: 'Pathology Diagnostics' },
    'action-planner': { title: lang === 'hi' ? 'आपदा-पूर्व प्राथमिकता कार्य' : 'Pre-Disaster Action Planner', category: 'Risk Mitigation' },
    'farming-guide': { title: lang === 'hi' ? 'बुवाई-से-कटाई संपूर्ण मार्गदर्शिका' : 'Sowing to Harvest Agronomy Guide', category: 'Agronomy Knowledge' },
    'crop-advisor': { title: lang === 'hi' ? 'फसल सलाहकार' : 'Crop Advisor: Risk · Plan · Recovery', category: 'Core Workflow' },
    'climate-risk': { title: lang === 'hi' ? '72-घंटे जलवायु जोखिम रडार' : '72-Hour Climate Hazard Radar', category: 'Early Warning' },
    'damage-report': { title: lang === 'hi' ? 'फसल क्षति एवं बीमा दावा' : 'Guided Damage & Insurance Claim', category: 'Loss Assessment' },
    'recover-let-go': { title: lang === 'hi' ? 'फसल रिकवरी डॉक्टर' : 'Recovery Doctor', category: 'Decision' },
    'marketplace': { title: lang === 'hi' ? 'मांग-आधारित कॉर्पोरेट बाज़ार' : 'Demand-First Corporate Procurement', category: 'Commerce & Escrow' },
    'company-dashboard': { title: lang === 'hi' ? 'कॉर्पोरेट एफएमसीजी प्रोक्योरमेंट' : 'Corporate FMCG Sourcing Terminal', category: 'Enterprise Hub' },
    'kheti-khata': { title: lang === 'hi' ? 'डिजिटल बहीखाता एवं मंडी भाव' : 'Digital Farm Ledger & Mandi Ticker', category: 'Financial Accounting' },
    'krishi-seva': { title: lang === 'hi' ? 'मशीनरी रेंटल, श्रमिक एवं ऋण' : 'Machinery Hire, Labor & Credit', category: 'Field Operations' },
    'community': { title: lang === 'hi' ? 'किसान चौपाल एवं कम्युनिटी' : 'Kisan Chaupal & Community Forum', category: 'Social Agronomy' },
    'admin-portal': { title: lang === 'hi' ? 'सिस्टम एडमिन व टेलीमेट्री' : 'Platform Operations & Telemetry', category: 'System Governance' }
  };

  const currentPage = pageTitles[activeTab] || { title: 'CropShield 360', category: 'Dashboard' };

  return (
    <header className="app-header sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xl border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-colors duration-200">
      {/* Left: Mobile Trigger & Dynamic Page Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0 mr-3">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0 max-w-[18rem] xl:max-w-[24rem]">
          <div className="flex items-center gap-1.5 text-[11px] text-blue-400 font-medium whitespace-nowrap overflow-hidden">
            <span className="font-semibold text-indigo-700">CropShield 360</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-500">{currentPage.category}</span>
          </div>
          <h1 className="text-sm sm:text-base font-black text-slate-900 tracking-tight leading-tight truncate" title={currentPage.title}>
            {currentPage.title}
          </h1>
        </div>
      </div>

      {/* Middle / Right: GPS Badge + Weather Alert + Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        {/* GPS Geolocation Pill */}
        <button
          onClick={requestLocationPermission}
          title={farmLocation.permissionGranted 
            ? `Calibrated: ${farmLocation.lat}°N, ${farmLocation.lng}°E (${farmLocation.zone})` 
            : 'Click to calibrate GPS with browser location permission'}
          className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
            farmLocation.permissionGranted
              ? 'bg-blue-950/40 text-blue-300 border-blue-500/30'
              : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-400'
          }`}
        >
          <Compass className={`w-3.5 h-3.5 text-blue-400 ${farmLocation.isCalibrating ? 'animate-spin' : ''}`} />
          <span className="truncate max-w-[170px] text-[11px]">
            {farmLocation.isCalibrating 
              ? (lang === 'hi' ? 'GPS कैलिब्रेट हो रहा...' : 'Calibrating GPS...') 
              : farmLocation.name}
          </span>
          {farmLocation.permissionGranted && (
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
          )}
        </button>

        {/* Weather Hazard Quick Indicator */}
        <div 
          onClick={() => setIsDawaiModalOpen(true)}
          className="hidden 2xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-950/30 border border-amber-800/50 text-amber-200 text-xs font-semibold cursor-pointer hover:border-amber-500/60 transition shadow-xs"
          title="Click to check pesticide spray safety"
        >
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          <span className="font-black text-[10px] uppercase tracking-wider text-amber-300">
            {weatherAlert.severity} {lang === 'hi' ? 'अलर्ट' : 'ALERT'}:
          </span>
          <span className="truncate max-w-[130px] text-[11px] text-amber-200/90 font-mono">
            {weatherAlert.windSpeedKmh} km/h • 58mm Rain
          </span>
        </div>

        {/* Chemical Spray Safety Check Button */}
        <button
          onClick={() => setIsDawaiModalOpen(true)}
          className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-blue-500/40 text-xs font-bold transition shadow-xs"
          title="Test Dawai Spray Safety"
        >
          <Beaker className="w-3.5 h-3.5 text-cyan-400" />
          <span>{lang === 'hi' ? 'दवा सुरक्षा' : 'Spray Safety'}</span>
        </button>

        {/* Dark Mode / Light Mode Switcher */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle Dark and Light Mode"
          className="p-1.5 sm:p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700"
          title={isDark ? 'Switch to Crisp Light Mode' : 'Switch to High-Contrast Dark Mode'}
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
          ) : (
            <Moon className="w-4 h-4 text-blue-400" />
          )}
        </button>

        {/* Pure Language Switcher (EN & हिन्दी) */}
        <div className="flex rounded-xl bg-slate-100 p-0.5 border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setLang('en')}
            className={`px-2 sm:px-2.5 py-1 rounded-lg transition text-[11px] ${
              lang === 'en' 
                ? 'bg-blue-600 text-white shadow-xs font-black' 
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setLang('hi')}
            className={`px-2 sm:px-2.5 py-1 rounded-lg transition text-[11px] ${
              lang === 'hi' 
                ? 'bg-blue-600 text-white shadow-xs font-black' 
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            हिन्दी
          </button>
        </div>

        {/* Voice Copilot Button */}
        <button
          onClick={() => setIsVoiceModalOpen(true)}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-black shadow-md shadow-blue-500/20 transition"
          title="AI Voice Assistant"
        >
          <Mic className="w-3.5 h-3.5 text-blue-200" />
          <span className="hidden sm:inline">{lang === 'hi' ? 'वॉयस AI' : 'Voice AI'}</span>
        </button>

        {/* Farmer Profile Button */}
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 hover:border-blue-400 text-blue-800 text-xs font-semibold transition"
          title="Manage Account & Login"
        >
          <UserCheck className="w-3.5 h-3.5 text-blue-600" />
          <span className="hidden md:inline font-mono text-[11px]">
            {isAuthenticated ? currentUser.name.split(' ')[0] : 'Login'}
          </span>
        </button>

        {/* Emergency SOS Red Button */}
        <button
          onClick={() => setIsEmergencyModalOpen(true)}
          className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white text-xs font-black shadow-xs transition animate-pulse"
          title="Emergency Help & Rescue"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>SOS</span>
        </button>
      </div>
    </header>
  );
}
