import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import * as db from '../services/db';
import { calculateMatch as matchRule, ledgerTotals } from '../services/rules';
import { fetchLiveWeather } from '../services/weather';
import {
  INITIAL_CROPS,
  INITIAL_WEATHER_ALERT,
  COMPANY_DEMANDS,
  MANDI_BHAV_DATA,
  KHETI_KHATA_ENTRIES,
  MACHINERY_LISTINGS,
  LABOUR_LISTINGS,
  GOVT_SCHEMES,
  FORUM_POSTS,
  DAWAI_DIRECTORY,
  EMERGENCY_CONTACTS
} from '../data/mockData';


const GUEST_PHOTOS = [
  { id: 'photo-1', title: 'Wheat Crown Root Initiation Inspection', parcel: 'Parcel A (Taraori 5.5 Ac)', category: 'Canopy Health', timestamp: 'Today, 08:30 AM', imageUrl: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800&auto=format&fit=crop&q=80', notes: 'Even germination observed; tillering vigorous with zero broadleaf weed infestation post-irrigation.', diagnosticResult: 'Optimal Vegetative Stage (98% Healthy)' },
  { id: 'photo-2', title: 'Drainage Furrow Pre-Storm Excavation', parcel: 'Parcel B (Nilokheri 3.0 Ac)', category: 'Soil & Water', timestamp: 'Yesterday, 04:15 PM', imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=80', notes: 'Peripheral channels deepened to 45cm depth to accommodate anticipated downpour.', diagnosticResult: 'Runoff Protection Ready' },
  { id: 'photo-3', title: 'Basmati Rice Post-Harvest Stubble Field', parcel: 'Parcel C (Indri 2.0 Ac)', category: 'Soil Health', timestamp: '25 Oct 2026, 11:20 AM', imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d69106093?w=800&auto=format&fit=crop&q=80', notes: 'Stubble retained for mulching (Happy Seeder operated). Zero burning protocol strictly followed.', diagnosticResult: 'Carbon Credit Qualified' }
];
const GUEST_ACTIONS = [
  { id: 'act-1', title: 'Open field drainage furrows to discharge 55mm runoff (खेत की मेड़ से जल निकासी नालियां खोलें)', urgency: 'Immediate (Next 6h)', type: 'Drainage', estimatedCost: 800, isCompleted: false, tag: 'Critical' },
  { id: 'act-2', title: 'Hold scheduled fungicide spray — Wind speed exceeds safe threshold (छिड़काव तुरंत रोकें)', urgency: 'Immediate', type: 'Spray Hold', estimatedCost: 0, isCompleted: false, tag: 'Dawai Alert' },
  { id: 'act-3', title: 'Advance combine harvesting for 8.5 acre wheat field before rainstorm (गेहूं की त्वरित कटाई कराएं)', urgency: 'Next 18 Hours', type: 'Advance Harvest', estimatedCost: 9500, isCompleted: false, tag: 'Loss Prevention' },
  { id: 'act-4', title: 'Cover stored harvested grains on threshing floor with waterproof tarpaulins (अनाज को तिरपाल से ढकें)', urgency: 'Next 12 Hours', type: 'Storage Protection', estimatedCost: 1200, isCompleted: true, tag: 'Storage' }
];
const GUEST_DEALS = [
  { id: 'deal-1', demandId: 'dem-101', buyerName: 'ITC Agri-Business Division', cropName: 'Wheat (गेहूं)', offeredQuantity: 420, offeredPrice: 2360, deliveryLocation: 'ITC Procurement Hub, Karnal', distanceKm: 42, transportCost: 18900, netEarnings: 972300, status: 'offer_sent', matchScore: 96, createdAt: 'Today, 09:30 AM' }
];
const GUEST_POOLS = [
  { id: 'pool-1', crop: 'Wheat (गेहूं)', targetQuantity: 1000, currentQuantity: 670, buyerName: 'Patanjali Foods Limited', committedFarmersCount: 6, offeredRate: 2340, deadline: '2026-11-15', userParticipating: false, userContribution: 0 }
];

const AppContext = createContext();

const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const AppProvider = ({ children }) => {
  // Navigation & User State
  const [activeTab, setActiveTab] = useState('crop-advisor');
  const [userRole, setUserRole] = useState('farmer'); // 'farmer', 'company', 'admin'
  const [isOffline, setIsOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false);
  const [syncCount, setSyncCount] = useState(0);

  // GPS Geolocation State
  const [farmLocation, setFarmLocation] = useState(() => {
    return load('cs360_location', null) || {
      lat: 29.6857,
      lng: 76.9905,
      accuracyMeters: 12,
      name: 'Karnal, Haryana',
      zone: 'Indo-Gangetic Alluvial Plain (Trans-Gangetic)',
      elevationMeters: 252,
      permissionGranted: false,
      isCalibrating: false,
      lastUpdated: 'Live IMD Sync'
    };
  });

  // Request browser GPS Geolocation permission
  const requestLocationPermission = () => {
    setFarmLocation(prev => ({ ...prev, isCalibrating: true }));
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLoc = {
            lat: parseFloat(position.coords.latitude.toFixed(4)),
            lng: parseFloat(position.coords.longitude.toFixed(4)),
            accuracyMeters: Math.round(position.coords.accuracy || 10),
            name: `${parseFloat(position.coords.latitude.toFixed(2))}°N, ${parseFloat(position.coords.longitude.toFixed(2))}°E (Calibrated)`,
            zone: 'Localized Agro-Climatic Zone (IMD High-Resolution Grid)',
            elevationMeters: 248,
            permissionGranted: true,
            isCalibrating: false,
            lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setFarmLocation(newLoc);
          localStorage.setItem('cs360_location', JSON.stringify(newLoc));
        },
        (error) => {
          console.warn('Geolocation denied or unavailable, maintaining agronomic fallback:', error);
          const fallbackLoc = {
            ...farmLocation,
            permissionGranted: false,
            isCalibrating: false,
            lastUpdated: 'Fallback (Karnal Station)'
          };
          setFarmLocation(fallbackLoc);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    } else {
      setFarmLocation(prev => ({ ...prev, isCalibrating: false }));
    }
  };

  const { userId, isAuthenticated, currentUser, refreshProfile, requireAuth } = useAuth();

  // ---------- Data state (guest = demo data in memory; signed in = Supabase database) ----------
  const [farmPhotos, setFarmPhotos] = useState(GUEST_PHOTOS);
  const [crops, setCrops] = useState(INITIAL_CROPS);
  const [actionItems, setActionItems] = useState(GUEST_ACTIONS);
  const [khataEntries, setKhataEntries] = useState(KHETI_KHATA_ENTRIES);
  const [deals, setDeals] = useState(GUEST_DEALS);
  const [demands, setDemands] = useState(COMPANY_DEMANDS);
  const [groupPools, setGroupPools] = useState(GUEST_POOLS);
  const [assessments, setAssessments] = useState([]);
  const [dataStatus, setDataStatus] = useState('guest'); // guest | loading | synced | error
  const [guestPoints, setGuestPoints] = useState(1240);
  const farmerPoints = isAuthenticated ? (currentUser.points ?? 0) : guestPoints;
  const setFarmerPoints = (fn) => { if (!isAuthenticated) setGuestPoints(fn); };

  const [weatherAlert, setWeatherAlert] = useState(() => load('cs360_weather', INITIAL_WEATHER_ALERT));
  const [weatherStatus, setWeatherStatus] = useState('idle'); // idle | loading | live | error

  // Modals state
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isDawaiModalOpen, setIsDawaiModalOpen] = useState(false);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);
  const [isAddCropModalOpen, setIsAddCropModalOpen] = useState(false);
  const [isPostDemandModalOpen, setIsPostDemandModalOpen] = useState(false);
  const [isPhotoUploadModalOpen, setIsPhotoUploadModalOpen] = useState(false);
  const [activeContractDeal, setActiveContractDeal] = useState(null);

  const [farmerBadges] = useState([
    { name: 'Climate Champion 🛡️', desc: 'Completed 5 proactive weather protection steps' },
    { name: 'Quality Producer 🌾', desc: 'Grade A Export standard produce verified' },
    { name: 'Water Warrior 💧', desc: 'Saved 30% irrigation using DSR method' }
  ]);

  // Toast notifications
  const [toasts, setToasts] = useState([]);
  const dismissToast = useCallback((id) => setToasts(prev => prev.filter(t => t.id !== id)), []);
  const toast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts(prev => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);
  const fail = useCallback((err) => { console.error(err); toast(`Could not save: ${err?.message || 'network error'}`, 'error'); }, [toast]);

  // ---------- Load shared marketplace data (works signed-out too) ----------
  const loadShared = useCallback(async () => {
    try {
      const [d, p] = await Promise.all([db.loadDemands(), db.loadPools()]);
      if (d.length) setDemands(d);
      if (p.length) setGroupPools(p);
    } catch (err) { console.warn('Shared data unavailable, using demo data', err); }
  }, []);

  // ---------- Load the signed-in farmer's data ----------
  const loadMine = useCallback(async () => {
    if (!userId) return;
    setDataStatus('loading');
    try {
      const f = await db.loadFarm(userId);
      setCrops(f.crops); setActionItems(f.actions); setKhataEntries(f.ledger);
      setFarmPhotos(f.photos); setDeals(f.offers); setAssessments(f.assessments);
      setDataStatus('synced');
    } catch (err) { console.error(err); setDataStatus('error'); }
  }, [userId]);

  useEffect(() => { loadShared(); }, [loadShared, userId]);
  useEffect(() => {
    if (userId) { loadMine(); return; }
    // Signed out → reset to demo data
    setCrops(INITIAL_CROPS); setActionItems(GUEST_ACTIONS); setKhataEntries(KHETI_KHATA_ENTRIES);
    setFarmPhotos(GUEST_PHOTOS); setDeals(GUEST_DEALS); setAssessments([]); setDataStatus('guest');
  }, [userId, loadMine]);

  // Online / offline awareness
  useEffect(() => {
    const on = () => { setIsOffline(false); toast('Back online / इंटरनेट वापस आ गया', 'success'); setSyncCount(c => c + 1); };
    const off = () => { setIsOffline(true); toast('You are offline — changes need internet to save / आप ऑफ़लाइन हैं', 'info'); };
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, [toast]);
  useEffect(() => { if (syncCount && userId) { loadMine(); loadShared(); } }, [syncCount]); // eslint-disable-line react-hooks/exhaustive-deps

  // Live weather for the farm location (Open-Meteo), refreshed every 15 minutes
  const refreshWeather = useCallback(async () => {
    if (navigator.onLine === false) return;
    setWeatherStatus('loading');
    try {
      const live = await fetchLiveWeather(farmLocation.lat, farmLocation.lng);
      setWeatherAlert(prev => {
        const next = { ...prev, ...live, region: farmLocation.name };
        localStorage.setItem('cs360_weather', JSON.stringify(next));
        return next;
      });
      setWeatherStatus('live');
    } catch (err) {
      console.warn('Live weather unavailable, using last known data:', err);
      setWeatherStatus('error');
    }
  }, [farmLocation.lat, farmLocation.lng, farmLocation.name]);

  useEffect(() => {
    refreshWeather();
    const id = setInterval(refreshWeather, 15 * 60 * 1000);
    return () => clearInterval(id);
  }, [refreshWeather]);

  const guestNote = () => toast('Demo mode — sign in to save this to your farm / सेव करने के लिए लॉगिन करें', 'info');

  // ---------- Actions ----------
  const toggleAction = async (id) => {
    const item = actionItems.find(a => a.id === id);
    if (!item) return;
    const next = !item.isCompleted;
    setActionItems(prev => prev.map(a => a.id === id ? { ...a, isCompleted: next } : a));
    if (!isAuthenticated) { if (next) setGuestPoints(p => p + 50); guestNote(); return; }
    try {
      await db.setActionCompleted(id, next);
      refreshProfile();
      if (next) toast('Action completed +50 pts / कार्य पूरा हुआ', 'success');
    } catch (err) {
      setActionItems(prev => prev.map(a => a.id === id ? { ...a, isCompleted: !next } : a));
      fail(err);
    }
  };

  const addAction = async (a) => {
    if (!isAuthenticated) { setActionItems(prev => [...prev, { id: `act-${Date.now()}`, isCompleted: false, ...a }]); guestNote(); return; }
    try { const row = await db.insertAction(a); setActionItems(prev => [...prev, row]); toast('Task added / कार्य जोड़ा गया', 'success'); }
    catch (err) { fail(err); }
  };

  const addCrop = async (newCrop) => {
    if (!isAuthenticated) {
      setCrops(prev => [{ ...newCrop, id: `crop-${Date.now()}`, stageProgress: 60, healthStatus: 'Good', damagePercent: 0 }, ...prev]);
      setGuestPoints(p => p + 30); guestNote(); return;
    }
    try {
      const row = await db.insertCrop(newCrop);
      setCrops(prev => [...prev, row]);
      refreshProfile();
      toast('Crop saved +30 pts / फसल जोड़ी गई', 'success');
    } catch (err) { fail(err); }
  };

  const addFarmPhoto = async (photoData) => {
    if (!isAuthenticated) {
      setFarmPhotos(prev => [{ id: `photo-${Date.now()}`, timestamp: 'Just now', ...photoData }, ...prev]);
      setGuestPoints(p => p + 35); guestNote(); return;
    }
    try {
      let storagePath = null; let imageUrl = photoData.imageUrl;
      if (typeof imageUrl === 'string' && imageUrl.startsWith('data:')) {
        const blob = await (await fetch(imageUrl)).blob();
        storagePath = await db.uploadFarmMedia(userId, blob, (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg'));
      }
      const row = await db.insertPhoto({ ...photoData, storagePath, imageUrl });
      setFarmPhotos(prev => [{
        id: row.id, title: row.title, parcel: row.parcel, category: row.category, timestamp: 'Just now',
        imageUrl: photoData.imageUrl, storagePath, notes: row.notes, diagnosticResult: row.diagnostic_result
      }, ...prev]);
      refreshProfile();
      toast('Photo saved to your farm +35 pts / फोटो सेव हुई', 'success');
    } catch (err) { fail(err); }
  };

  const deleteFarmPhoto = async (id) => {
    const photo = farmPhotos.find(p => p.id === id);
    setFarmPhotos(prev => prev.filter(p => p.id !== id));
    if (!isAuthenticated) return;
    try { await db.deletePhoto(id); if (photo?.storagePath) await db.removeFarmMedia(photo.storagePath); }
    catch (err) { fail(err); loadMine(); }
  };

  const addCompanyDemand = async (newDemand) => {
    if (!requireAuth('login')) return;
    try {
      const row = await db.insertDemand(userId, newDemand);
      setDemands(prev => [row, ...prev]);
      toast('Demand posted — pending admin verification / मांग प्रकाशित हुई', 'success');
    } catch (err) { fail(err); }
  };

  const addKhataEntry = async (entry) => {
    if (!isAuthenticated) {
      setKhataEntries(prev => [{ ...entry, id: `kk-${Date.now()}`, date: new Date().toISOString().split('T')[0] }, ...prev]);
      setGuestPoints(p => p + 20); guestNote(); return;
    }
    try {
      const row = await db.insertLedger(entry);
      setKhataEntries(prev => [row, ...prev]);
      refreshProfile();
      toast('Ledger entry saved +20 pts / खाता दर्ज हुआ', 'success');
    } catch (err) { fail(err); }
  };

  const deleteKhataEntry = async (id) => {
    setKhataEntries(prev => prev.filter(e => e.id !== id));
    if (!isAuthenticated) return;
    try { await db.deleteLedger(id); } catch (err) { fail(err); loadMine(); }
  };

  const calculateMatch = (demand, crop) => matchRule(demand, crop);

  const joinGroupPool = async (poolId, quintals) => {
    if (!requireAuth('login')) return;
    try {
      await db.joinPool(poolId, quintals);
      setGroupPools(await db.loadPools());
      refreshProfile();
      toast('Joined group pool +100 pts / ग्रुप पूल से जुड़े', 'success');
    } catch (err) { fail(err); }
  };

  // Opening a contract also records the offer in the database (when signed in)
  const openContractDeal = async (deal) => {
    setActiveContractDeal(deal);
    if (!deal || !deal.buyerName || !isAuthenticated) return;
    try {
      const row = await db.insertOffer(deal);
      setDeals(prev => [row, ...prev]);
    } catch (err) { console.warn('Offer not recorded', err); }
  };

  const saveAssessment = async (a) => {
    if (!isAuthenticated) { setAssessments(prev => [{ id: `a-${Date.now()}`, createdAt: new Date().toISOString(), ...a }, ...prev].slice(0, 20)); guestNote(); return; }
    try {
      const row = await db.insertAssessment(a);
      setAssessments(prev => [{ id: row.id, crop: row.crop, stage: row.stage, acres: Number(row.acres), riskScore: row.risk_score, riskLevel: row.risk_level, hazards: row.hazard_scores, source: row.weather_source, createdAt: row.created_at }, ...prev].slice(0, 20));
      toast('Assessment saved / आकलन सेव हुआ', 'success');
    } catch (err) { fail(err); }
  };

  const exportData = () => {
    const dump = { profile: currentUser, crops, actionItems, ledger: khataEntries, photos: farmPhotos.map(({ imageUrl, ...p }) => p), offers: deals, assessments };
    const blob = new Blob([JSON.stringify({ app: 'CropShield 360', exportedAt: new Date().toISOString(), data: dump }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cropshield-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast('Backup downloaded / बैकअप डाउनलोड हुआ', 'success');
  };

  const exportLedgerCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['Date', 'Type', 'Category', 'Amount (INR)', 'Description'], ...khataEntries.map(e => [e.date, e.type, e.category, e.amount, e.description])];
    const blob = new Blob(['\ufeff' + rows.map(r => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kheti-khata-ledger.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast('Ledger exported (opens in Excel) / खाता एक्सपोर्ट हुआ', 'success');
  };

  const resetDemoData = () => { loadShared(); loadMine(); toast('Data refreshed from the database / डेटा ताज़ा हुआ', 'success'); };

  const { totalExpenses, totalIncome, netFarmProfit, profitPerAcre } = ledgerTotals(khataEntries, crops);
  const backendOnline = dataStatus === 'synced';

  return (
    <AppContext.Provider value={{
      activeTab,
      setActiveTab,
      userRole,
      setUserRole,
      isOffline,
      setIsOffline,
      exportData,
      exportLedgerCsv,
      resetDemoData,
      backendOnline,
      dataStatus,
      reloadData: loadMine,
      assessments,
      saveAssessment,
      addAction,
      deleteKhataEntry,
      toasts,
      toast,
      dismissToast,
      weatherStatus,
      refreshWeather,
      syncCount,
      setSyncCount,
      // GPS Geolocation
      farmLocation,
      setFarmLocation,
      requestLocationPermission,
      // Farm Photos
      farmPhotos,
      addFarmPhoto,
      deleteFarmPhoto,
      isPhotoUploadModalOpen,
      setIsPhotoUploadModalOpen,
      // Crops & Alerts
      crops,
      addCrop,
      weatherAlert,
      setWeatherAlert,
      actionItems,
      toggleAction,
      demands,
      addCompanyDemand,
      deals,
      setDeals,
      groupPools,
      joinGroupPool,
      khataEntries,
      addKhataEntry,
      totalExpenses,
      totalIncome,
      netFarmProfit,
      profitPerAcre,
      calculateMatch,
      farmerPoints,
      setFarmerPoints,
      farmerBadges,
      // Modals
      isEmergencyModalOpen,
      setIsEmergencyModalOpen,
      isDawaiModalOpen,
      setIsDawaiModalOpen,
      isContractModalOpen,
      setIsContractModalOpen,
      isVoiceModalOpen,
      setIsVoiceModalOpen,
      isSmsModalOpen,
      setIsSmsModalOpen,
      isAddCropModalOpen,
      setIsAddCropModalOpen,
      isPostDemandModalOpen,
      setIsPostDemandModalOpen,
      activeContractDeal,
      setActiveContractDeal: openContractDeal
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
