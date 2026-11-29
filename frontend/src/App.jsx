import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useApp } from './context/AppContext';
import { useLanguage } from './context/LanguageContext';

// Enterprise Layout Components
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MobileBottomNav from './components/MobileBottomNav';

// Public Startup Landing Page
const LandingPage = lazy(() => import('./components/LandingPage'));

// Core Application Views
const MyFarmTodayView = lazy(() => import('./components/MyFarmTodayView'));
const FarmHealthView = lazy(() => import('./components/FarmHealthView'));
const KisanSaathiChat = lazy(() => import('./components/KisanSaathiChat'));
const ActionPlannerView = lazy(() => import('./components/ActionPlannerView'));
const CropDiseaseScanner = lazy(() => import('./components/CropDiseaseScanner'));
const CompleteFarmingGuide = lazy(() => import('./components/CompleteFarmingGuide'));
const CropAdvisorView = lazy(() => import('./components/CropAdvisorView'));
const ClimateRiskView = lazy(() => import('./components/ClimateRiskView'));
const DamageReportView = lazy(() => import('./components/DamageReportView'));
const RecoverOrLetGoView = lazy(() => import('./components/RecoverOrLetGoView'));
const MarketplaceView = lazy(() => import('./components/MarketplaceView'));
const CompanyDashboardView = lazy(() => import('./components/CompanyDashboardView'));
const KhetiKhataView = lazy(() => import('./components/KhetiKhataView'));
const KrishiSevaView = lazy(() => import('./components/KrishiSevaView'));
const CommunityView = lazy(() => import('./components/CommunityView'));
const AdminPortalView = lazy(() => import('./components/AdminPortalView'));
// Smart Intelligence Suite
const SentinelView = lazy(() => import('./components/smart/SentinelView'));
const ThreatRadarView = lazy(() => import('./components/smart/ThreatRadarView'));
const ProofBookView = lazy(() => import('./components/smart/ProofBookView'));
const InputGuardianView = lazy(() => import('./components/smart/InputGuardianView'));
const WaterWiseView = lazy(() => import('./components/smart/WaterWiseView'));
const HarvestLearningView = lazy(() => import('./components/smart/HarvestLearningView'));

// Global System Modals
const VoiceCopilotModal = lazy(() => import('./components/VoiceCopilotModal'));
const EmergencySOSModal = lazy(() => import('./components/EmergencySOSModal'));
const DawaiSafetyModal = lazy(() => import('./components/DawaiSafetyModal'));
const ContractPDFModal = lazy(() => import('./components/ContractPDFModal'));
const SMSAlertModal = lazy(() => import('./components/SMSAlertModal'));
const AuthModal = lazy(() => import('./components/AuthModal'));
const PhotoUploadModal = lazy(() => import('./components/PhotoUploadModal'));

import ErrorBoundary from './components/ErrorBoundary';
import ToastHost from './components/ToastHost';
import CommandPalette from './components/CommandPalette';
import { ShieldCheck, WifiOff, Loader2, CloudSun, RefreshCw } from 'lucide-react';

const PageLoader = () => (
  <div className="flex items-center justify-center py-32 text-emerald-600"><Loader2 className="w-8 h-8 animate-spin" /></div>
);

export default function App() {
  const { activeTab, setActiveTab, isOffline, weatherAlert, weatherStatus, refreshWeather, farmLocation } = useApp();
  const { lang, t } = useLanguage();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showLandingPage, setShowLandingPage] = useState(true);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [activeTab]);

  const handleLaunchApp = (tab = 'my-farm') => {
    setActiveTab(tab);
    setShowLandingPage(false);
  };

  // If viewing public landing page
  if (showLandingPage) {
    return (
      <Suspense fallback={<PageLoader />}><LandingPage onLaunchApp={handleLaunchApp} /></Suspense>
    );
  }

  return (
    <div className="app-shell min-h-screen bg-slate-50 text-slate-900 flex selection:bg-blue-600 selection:text-white antialiased transition-colors duration-200">
      {/* Enterprise Collapsible/Responsive Sidebar Navigation */}
      <Sidebar 
        isMobileOpen={isMobileOpen} 
        setIsMobileOpen={setIsMobileOpen} 
        onShowLanding={() => setShowLandingPage(true)} 
      />

      {/* Main SaaS App Shell Container */}
      <div className="app-main flex-1 lg:pl-72 flex flex-col min-h-screen w-full pb-16 lg:pb-0">
        {/* Sticky Header with Tickers & Quick Actions */}
        <Header setIsMobileOpen={setIsMobileOpen} />

        {/* Primary Dynamic Dashboard Viewport */}
        {isOffline && (
          <div className="bg-amber-500 text-white text-xs font-bold px-4 py-2 flex items-center justify-center gap-2">
            <WifiOff className="w-4 h-4" /> Offline mode — your changes are saved on this device / ऑफ़लाइन मोड
          </div>
        )}
        <div className="bg-indigo-50 border-b border-indigo-100 text-[11px] sm:text-xs text-indigo-900 px-4 py-1.5 flex items-center justify-center gap-3 flex-wrap">
          <CloudSun className="w-4 h-4 text-indigo-600" />
          <span className="font-bold">{weatherStatus === 'live' ? '● LIVE' : 'Last known'}</span>
          <span>{farmLocation.name}</span>
          <span>{weatherAlert.temperatureC}°C · 💨 {weatherAlert.windSpeedKmh} km/h · 🌧 {weatherAlert.expectedRainfallMm} mm/36h</span>
          <span className="font-bold">Risk {weatherAlert.riskScore} ({weatherAlert.severity})</span>
          <button onClick={() => window.dispatchEvent(new Event('cs360:palette'))} className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-indigo-200 bg-white text-[10px] font-bold text-indigo-800 hover:bg-indigo-100">
            Search <kbd className="opacity-60">Ctrl K</kbd>
          </button>
          <button onClick={refreshWeather} aria-label="Refresh weather" className="p-1 rounded hover:bg-indigo-100">
            <RefreshCw className={`w-3.5 h-3.5 ${weatherStatus === 'loading' ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <main className="app-content flex-grow max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 w-full">
          <ErrorBoundary resetKey={activeTab}>
          <Suspense fallback={<PageLoader />}>
          {activeTab === 'my-farm' && <MyFarmTodayView />}
          {(activeTab === '3d-digital-twin' || activeTab === 'crop-health') && <FarmHealthView />}
          {activeTab === 'action-planner' && <CropAdvisorView initialStep={2} />}
          {activeTab === 'disease-scanner' && <CropDiseaseScanner />}
          {activeTab === 'farming-guide' && <CompleteFarmingGuide />}
          {activeTab === 'crop-advisor' && <CropAdvisorView initialStep={1} />}
          {activeTab === 'climate-risk' && <CropAdvisorView initialStep={1} />}
          {activeTab === 'damage-report' && <DamageReportView />}
          {activeTab === 'recover-let-go' && <RecoverOrLetGoView />}
          {activeTab === 'marketplace' && <MarketplaceView />}
          {activeTab === 'company-dashboard' && <CompanyDashboardView />}
          {activeTab === 'kheti-khata' && <KhetiKhataView />}
          {activeTab === 'krishi-seva' && <KrishiSevaView />}
          {activeTab === 'community' && <CommunityView />}
          {activeTab === 'admin-portal' && <AdminPortalView />}
          {activeTab === 'sentinel' && <SentinelView />}
          {activeTab === 'threat-radar' && <ThreatRadarView />}
          {activeTab === 'proofbook' && <ProofBookView />}
          {activeTab === 'input-guardian' && <InputGuardianView />}
          {activeTab === 'waterwise' && <WaterWiseView />}
          {activeTab === 'harvest-learning' && <HarvestLearningView />}
          </Suspense>
          </ErrorBoundary>
        </main>

        {/* Official Enterprise Footer & Agronomic Innovation Position */}
        <footer className="app-footer border-t border-slate-200 bg-white py-6 px-4 sm:px-6 lg:px-8 text-xs text-slate-500 mt-auto transition-colors duration-200">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-sm">
                <ShieldCheck className="w-4 h-4 text-blue-400 stroke-[2.5]" />
              </div>
              <div>
                <span className="font-extrabold text-slate-900 block text-sm">
                  CropShield <span className="text-blue-400">360</span> • {t.tagline}
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {t.mission}
                </span>
              </div>
            </div>

            <div className="text-center md:text-right max-w-2xl text-[11px] text-slate-400 leading-relaxed border-t md:border-t-0 md:border-l border-slate-800/80 pt-3 md:pt-0 md:pl-5">
              <p>
                <strong className="text-slate-800 font-semibold">
                  {lang === 'hi' ? 'वैज्ञानिक एवं नवाचार स्थिति:' : 'Scientific & Innovation Position:'}
                </strong>{' '}
                {lang === 'hi' 
                  ? 'हम सामान्य मौसम पूर्वानुमान का दावा नहीं करते। क्रॉपशील्ड 360 का नवाचार मौसम जोखिम को विकास-अवस्था आधारित सुरक्षात्मक कार्रवाई से जोड़ने, अपरिहार्य फसल क्षति की 3-मार्गी वैज्ञानिक रिकवरी करने, और मांग-प्रथम कॉर्पोरेट बाज़ार से सीधा जोड़ने में है।' 
                  : "We connect stage-specific crop risk to urgent field actions, offer rigorous post-damage 3-pathway economic recovery, and connect farmer supply to direct corporate demand with verified escrow contracts."}
              </p>
            </div>
          </div>
        </footer>
      </div>

      {/* Thumb-Friendly Bottom Navigation for Mobile Phones */}
      <MobileBottomNav />

      {/* Global Interactive System Modals */}
      <Suspense fallback={null}>
        <VoiceCopilotModal />
        <EmergencySOSModal />
        <DawaiSafetyModal />
        <ContractPDFModal />
        <SMSAlertModal />
        <AuthModal />
        <PhotoUploadModal />
        <KisanSaathiChat />
      </Suspense>
      <ToastHost />
      <CommandPalette />
    </div>
  );
}
