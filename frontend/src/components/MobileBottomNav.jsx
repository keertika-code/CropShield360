import React from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  LayoutDashboard, 
  Scan, 
  Scale, 
  ShoppingBag, 
  Mic 
} from 'lucide-react';

export default function MobileBottomNav() {
  const { activeTab, setActiveTab, setIsVoiceModalOpen } = useApp();
  const { lang } = useLanguage();

  const navItems = [
    { id: 'my-farm', label: lang === 'hi' ? 'कॉकपिट' : 'Cockpit', icon: LayoutDashboard },
    { id: 'disease-scanner', label: lang === 'hi' ? 'डॉक्टर' : 'Doctor', icon: Scan },
    { id: 'recover-let-go', label: lang === 'hi' ? 'रिकवरी' : 'Recover', icon: Scale },
    { id: 'marketplace', label: lang === 'hi' ? 'बाज़ार' : 'Market', icon: ShoppingBag }
  ];

  return (
    <div className="app-mobile-nav lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-2xl">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition ${
              isActive 
                ? 'text-blue-400 font-black' 
                : 'text-slate-500 font-medium hover:text-slate-900'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[10px] mt-0.5">{item.label}</span>
          </button>
        );
      })}

      {/* Center Voice AI Mic Button */}
      <button
        onClick={() => setIsVoiceModalOpen(true)}
        className="w-12 h-12 -mt-6 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/40 border-2 border-white hover:scale-105 transition"
        title="Voice Copilot"
      >
        <Mic className="w-5 h-5 text-white" />
      </button>
    </div>
  );
}
