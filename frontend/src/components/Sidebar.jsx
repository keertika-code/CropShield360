import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  Sprout, 
  Scan, 
  Compass, 
  CloudRain, 
  Scale, 
  ShoppingBag, 
  BookOpen, 
  Wrench, 
  Users, 
  UserCheck, 
  Trophy, 
  ChevronRight, 
  X,
  MapPin,
  Sparkles,
  ClipboardList,
  AlertTriangle,
  Building2,
  Lock,
  Globe,
  Radar,
  MapPinned,
  BookLock,
  FlaskConical,
  Droplets,
  Sprout as SproutIcon
} from 'lucide-react';

export default function Sidebar({ isMobileOpen, setIsMobileOpen, onShowLanding }) {
  const { lang } = useLanguage();
  const { activeTab, setActiveTab, farmerPoints } = useApp();
  const { currentUser, setIsAuthModalOpen, isAuthenticated, isAdmin } = useAuth();

  const navigationGroups = [
    {
      groupTitle: lang === 'hi' ? 'मुख्य कार्यक्षेत्र' : 'CORE PLATFORM',
      items: [
        { id: 'my-farm', label: lang === 'hi' ? 'खेत अवलोकन (कॉकपिट)' : 'Farm Cockpit & Today', icon: LayoutDashboard },
        { id: 'action-planner', label: lang === 'hi' ? 'आज की कार्य योजना' : 'Today Action Planner', icon: ClipboardList, badge: 'Tasks' },
        { id: 'crop-health', label: lang === 'hi' ? 'खेत रिपोर्ट कार्ड' : 'Khet Report Card', icon: Sprout, badge: 'LIVE' },
        { id: 'disease-scanner', label: lang === 'hi' ? 'एआई फसल डॉक्टर' : 'AI Disease Detection', icon: Scan, badge: 'AI' },
        { id: 'farming-guide', label: lang === 'hi' ? 'बुवाई से कटाई संपूर्ण विधि' : 'Sowing to Harvest Guide', icon: Compass }
      ]
    },
    {
      groupTitle: lang === 'hi' ? 'जोखिम एवं आर्थिक निर्णय' : 'AI RISK & DECISION',
      items: [
        { id: 'crop-advisor', label: lang === 'hi' ? 'फसल सलाहकार (नया)' : 'Crop Advisor (3 modules)', icon: ShieldCheck, badge: 'Core' },
        { id: 'climate-risk', label: lang === 'hi' ? 'मौसम जोखिम एवं अलर्ट' : 'Weather & Climate Risk', icon: CloudRain, badge: 'Hazard' },
        { id: 'damage-report', label: lang === 'hi' ? 'फसल क्षति रिपोर्ट' : 'Guided Damage Report', icon: AlertTriangle, badge: 'Audit' },
        { id: 'recover-let-go', label: lang === 'hi' ? 'फसल रिकवरी डॉक्टर' : 'Recovery Doctor', icon: Scale, badge: 'NEW' }
      ]
    },
    {
      groupTitle: lang === 'hi' ? 'स्मार्ट इंटेलिजेंस' : 'SMART INTELLIGENCE',
      items: [
        { id: 'sentinel', label: lang === 'hi' ? 'सेंटिनल खतरा पूर्वानुमान' : 'Sentinel Threat Forecast', icon: Radar, badge: 'AI' },
        { id: 'threat-radar', label: lang === 'hi' ? 'पड़ोस खतरा रडार' : 'Neighbourhood Threat Radar', icon: MapPinned, badge: 'NEW' },
        { id: 'proofbook', label: lang === 'hi' ? 'प्रूफबुक (फसल इतिहास)' : 'ProofBook Evidence', icon: BookLock },
        { id: 'input-guardian', label: lang === 'hi' ? 'खाद-दवाई सुरक्षा जांच' : 'Input Guardian', icon: FlaskConical, badge: 'Safety' },
        { id: 'waterwise', label: lang === 'hi' ? 'वाटरवाइज़ सिंचाई' : 'WaterWise Irrigation', icon: Droplets },
        { id: 'harvest-learning', label: lang === 'hi' ? 'हर फसल से सीख' : 'Learning from Harvest', icon: SproutIcon, badge: 'NEW' }
      ]
    },
    {
      groupTitle: lang === 'hi' ? 'बाज़ार एवं वित्तीय सेवाएं' : 'COMMERCE & FINANCE',
      items: [
        { id: 'marketplace', label: lang === 'hi' ? 'मांग-आधारित बाज़ार' : 'Demand Marketplace', icon: ShoppingBag, badge: 'Demand' },
        { id: 'company-dashboard', label: lang === 'hi' ? 'कॉर्पोरेट खरीदार हब' : 'Corporate Buyer Hub', icon: Building2, badge: 'FMCG' },
        { id: 'kheti-khata', label: lang === 'hi' ? 'डिजिटल बहीखाता व मंडी' : 'Farm Ledger & Mandi', icon: BookOpen },
        { id: 'krishi-seva', label: lang === 'hi' ? 'मशीनरी, श्रम एवं ऋण' : 'Machinery, Labor & Loans', icon: Wrench }
      ]
    },
    {
      groupTitle: lang === 'hi' ? 'समुदाय एवं प्रशासन' : 'COMMUNITY & ADMIN',
      items: [
        { id: 'community', label: lang === 'hi' ? 'किसान चौपाल व पॉडकास्ट' : 'Kisan Chaupal & Community', icon: Users },
        { id: 'admin-portal', label: lang === 'hi' ? 'प्रशासन व सत्यापन' : 'Platform Operations Admin', icon: Lock, badge: 'Ops' }
      ]
    }
  ];

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    if (setIsMobileOpen) setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Main Enterprise Sidebar Container (Deep Midnight Navy) */}
      <aside className={`enterprise-sidebar fixed top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-slate-200 text-slate-700 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Brand & Organization Switcher */}
        <div>
          <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between bg-white">
            <div 
              onClick={() => handleSelectTab('my-farm')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition">
                <ShieldCheck className="w-5 h-5 text-white stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="font-black text-base tracking-tight text-slate-900">
                    CropShield <span className="text-blue-400">360</span>
                  </span>
                </div>
                <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block -mt-0.5">
                  Climate Intelligence OS
                </span>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button 
              onClick={() => setIsMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active Farm Parcel Selector Card */}
          <div className="p-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs shadow-inner">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse shrink-0" />
                <div className="truncate">
                  <span className="font-bold text-slate-800 block truncate">Taraori North Parcel #1</span>
                  <span className="text-[10px] text-slate-500 font-mono">8.5 Acres • Wheat & Basmati</span>
                </div>
              </div>
              <span className="text-[9px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/30 shrink-0 uppercase tracking-wider">
                Live
              </span>
            </div>
          </div>

          {/* Navigation Items (Grouped with Clear Visual Hierarchy) */}
          <nav className="px-3 space-y-4 overflow-y-auto max-h-[calc(100vh-280px)] py-1 scrollbar-none">
            {navigationGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <span className="px-3 text-[10px] font-extrabold tracking-widest text-slate-500 uppercase block mb-1">
                  {group.groupTitle}
                </span>

                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectTab(item.id)}
                      className={`enterprise-nav-item w-full ${isActive ? 'active' : ''}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge && (
                        <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                          isActive 
                            ? 'bg-blue-600 text-white' 
                            : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}

            {/* Back to Landing Page Button */}
            {onShowLanding && (
              <div className="pt-2 px-1">
                <button
                  onClick={onShowLanding}
                  className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800 transition flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-blue-400" />
                    <span>View Public Landing Page</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>
            )}
          </nav>
        </div>

        {/* Bottom Section: Gamified Eco-Points & User KYC Profile */}
        <div className="p-3 border-t border-slate-200 bg-white space-y-2">
          {/* Krishi Ratna Climate Score Pill */}
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 font-medium text-[11px]">
              <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Krishi Ratna Score:</span>
            </div>
            <span className="font-mono font-extrabold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/30 text-[11px]">
              {farmerPoints} Pts
            </span>
          </div>

          {/* User Profile Card */}
          <div 
            onClick={() => setIsAuthModalOpen(true)}
            className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-blue-300 cursor-pointer flex items-center justify-between transition group shadow-xs"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-violet-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs">
                {currentUser.name.charAt(0)}
              </div>
              <div className="truncate">
                <span className="font-bold text-xs text-slate-800 block truncate group-hover:text-blue-400 transition">{currentUser.name}</span>
                <span className="text-[10px] text-blue-400 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  {isAuthenticated
                    ? (isAdmin ? (lang === 'hi' ? 'एडमिन · क्लाउड सिंक' : 'Admin · Cloud synced') : (lang === 'hi' ? 'क्लाउड में सुरक्षित' : 'Saved to cloud'))
                    : (lang === 'hi' ? 'डेमो मोड · लॉगिन करें' : 'Demo mode · Sign in to save')}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-900 group-hover:translate-x-0.5 transition shrink-0" />
          </div>
        </div>
      </aside>
    </>
  );
}
