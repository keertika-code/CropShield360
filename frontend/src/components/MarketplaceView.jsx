import React, { useState } from 'react';
import { MarketInsights } from './insights/PageInsights';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { 
  ShoppingBag, 
  Building2, 
  ShieldCheck, 
  CheckCircle2, 
  Users, 
  TrendingUp, 
  Truck, 
  Scale, 
  Sparkles, 
  Plus, 
  ArrowRight, 
  Clock, 
  MapPin, 
  Coins,
  Check,
  Zap,
  ArrowUpRight
} from 'lucide-react';

export default function MarketplaceView() {
  const { lang, t } = useLanguage();
  const { 
    demands, 
    crops, 
    calculateMatch, 
    setIsContractModalOpen, 
    setActiveContractDeal,
    groupPools,
    joinGroupPool,
    addCompanyDemand
  } = useApp();

  const [activeMarketTab, setActiveMarketTab] = useState('demands');
  const [selectedDemandForMatch, setSelectedDemandForMatch] = useState(null);
  const [poolInputQty, setPoolInputQty] = useState(100);
  const [showPostModal, setShowPostModal] = useState(false);

  const [newDemand, setNewDemand] = useState({
    buyerName: '',
    cropName: 'Wheat (गेहूं)',
    requiredQuantityQuintals: 500,
    qualityGrade: 'Grade A',
    priceRangeMin: 2300,
    priceRangeMax: 2400,
    requiredByDate: '2026-11-20',
    deliveryLocation: 'Karnal Regional Depot',
    maxRadiusKm: 100
  });

  const handlePostDemand = (e) => {
    e.preventDefault();
    if (!newDemand.buyerName) return;
    addCompanyDemand(newDemand);
    setShowPostModal(false);
    alert(lang === 'hi' ? 'कॉर्पोरेट खरीद मांग सफलतापूर्वक प्रकाशित की गई!' : 'Corporate Requirement Published Successfully!');
  };

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. HEADER & DEMAND SUMMARY BANNER
          ======================================================== */}
      <div className="hero-navy-card p-6">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {t.market.title}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500 text-slate-950 uppercase tracking-wider">
                Demand-First Architecture
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              {t.market.subtitle}
            </p>
          </div>

          <button
            onClick={() => setShowPostModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs shadow-md transition"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>{t.market.postRequirement}</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          2. MARKET NAVIGATION TABS
          ======================================================== */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveMarketTab('demands')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeMarketTab === 'demands' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>{lang === 'hi' ? 'कॉर्पोरेट मांग एवं एआई मैचिंग' : 'Corporate Demands & AI Match'}</span>
        </button>

        <button
          onClick={() => setActiveMarketTab('group-selling')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeMarketTab === 'group-selling' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{lang === 'hi' ? 'सामूहिक किसान बिक्री पूल' : 'Collective Group Selling Pool'}</span>
        </button>

        <button
          onClick={() => setActiveMarketTab('sell-vs-store')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeMarketTab === 'sell-vs-store' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>{lang === 'hi' ? 'अभी बेचें बनाम भंडारण लाभ' : 'Sell Now vs Store Intelligence'}</span>
        </button>

        <button
          onClick={() => setActiveMarketTab('logistics')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeMarketTab === 'logistics' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>{lang === 'hi' ? 'लॉजिस्टिक्स व शुद्ध मुनाफा' : 'Logistics Net Realization'}</span>
        </button>
      </div>

      {/* ========================================================
          3. TAB 1: CORPORATE DEMANDS & EXPLAINABLE MATCH
          ======================================================== */}
      {activeMarketTab === 'demands' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 8 Cols: Demand Rows */}
          <div className="lg:col-span-8 space-y-4">
            {demands.map((demand, idx) => {
              const matchedCrop = crops.find(c => c.name.toLowerCase().includes('wheat')) || crops[0];
              const matchResult = calculateMatch(demand, matchedCrop);
              const isTopMatch = idx === 0;

              return (
                <div 
                  key={demand.id} 
                  className={`p-5 rounded-2xl transition space-y-3.5 ${
                    isTopMatch 
                      ? 'surface-elevated border-2 border-blue-500/80 shadow-md' 
                      : 'surface-card'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-base text-white">{demand.buyerName}</h3>
                        {demand.isVerified && (
                          <span className="flex items-center gap-1 text-[10px] font-extrabold text-blue-300 bg-emerald-100 px-2 py-0.5 rounded border border-blue-500/40">
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                            {lang === 'hi' ? 'सत्यापित कॉर्पोरेट' : 'Verified Enterprise'}
                          </span>
                        )}
                        {isTopMatch && (
                          <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded">
                            ⭐ Top Recommended Match
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        Demand: <strong>{demand.requiredQuantityQuintals} Q</strong> • {demand.cropName} ({demand.qualityGrade})
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedDemandForMatch({ demand, matchResult })}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-950/20 border border-blue-500/40 text-emerald-900 text-xs font-extrabold hover:bg-emerald-100 transition shadow-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>{matchResult.score}% AI Match</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#f6faf7] border border-[#d3e5da] text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block font-semibold">{lang === 'hi' ? 'मूल्य सीमा:' : 'Price Range:'}</span>
                      <span className="font-mono font-black text-blue-300 text-sm">
                        ₹{demand.priceRangeMin} - ₹{demand.priceRangeMax} / Q
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-semibold">{lang === 'hi' ? 'डिलीवरी केंद्र:' : 'Delivery Hub:'}</span>
                      <span className="font-bold text-slate-200 truncate block">{demand.deliveryLocation}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-semibold">{lang === 'hi' ? 'समय सीमा:' : 'Deadline:'}</span>
                      <span className="font-mono font-bold text-slate-200">{demand.requiredByDate}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs border-t border-slate-800">
                    <span className="text-slate-600 text-[11px]">
                      Payment: <strong className="text-white">{demand.paymentTerms}</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedDemandForMatch({ demand, matchResult })}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-300 font-bold transition"
                      >
                        {lang === 'hi' ? 'मैच विश्लेषण' : 'Explain Score'}
                      </button>

                      <button
                        onClick={() => {
                          setActiveContractDeal({
                            id: `CS360-DEAL-${Date.now().toString().slice(-4)}`,
                            buyerName: demand.buyerName,
                            cropName: demand.cropName,
                            qualityGrade: demand.qualityGrade,
                            offeredQuantity: 420,
                            offeredPrice: demand.priceRangeMax - 20,
                            deliveryLocation: demand.deliveryLocation,
                            deliveryDate: demand.requiredByDate,
                            farmerName: 'Sardar Ram Singh',
                            farmerLocation: 'Village Taraori, Karnal, Haryana',
                            paymentTerms: demand.paymentTerms
                          });
                          setIsContractModalOpen(true);
                        }}
                        className="px-4 py-1.5 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-black transition shadow-xs flex items-center gap-1"
                      >
                        <span>{lang === 'hi' ? 'अनुबंध उत्पन्न करें' : 'Generate Agreement'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right 4 Cols: Explainable Match Detail Panel */}
          <div className="lg:col-span-4 ai-insight-panel p-5 h-fit space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <h3 className="text-xs font-black text-white uppercase tracking-wider">
                {lang === 'hi' ? 'एआई मिलान कारक विश्लेषण' : 'Matching Criteria Diagnostics'}
              </h3>
            </div>

            {selectedDemandForMatch ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-white border border-slate-800 flex items-center justify-between shadow-xs">
                  <div>
                    <h4 className="font-extrabold text-sm text-white">{selectedDemandForMatch.demand.buyerName}</h4>
                    <p className="text-xs text-slate-600">{selectedDemandForMatch.demand.cropName}</p>
                  </div>
                  <span className="text-2xl font-black text-blue-300 font-mono">
                    {selectedDemandForMatch.matchResult.score}%
                  </span>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-extrabold text-slate-300 uppercase tracking-wider block">
                    {lang === 'hi' ? 'सत्यापित मिलान मानदंड:' : 'Diagnostic Match Factors:'}
                  </span>
                  {selectedDemandForMatch.matchResult.reasons.map((r, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-white border border-[#d2e4da] text-xs text-slate-200 font-medium flex items-start gap-2 shadow-xs">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => {
                    setActiveContractDeal({
                      id: `CS360-DEAL-${Date.now().toString().slice(-4)}`,
                      buyerName: selectedDemandForMatch.demand.buyerName,
                      cropName: selectedDemandForMatch.demand.cropName,
                      qualityGrade: selectedDemandForMatch.demand.qualityGrade,
                      offeredQuantity: 420,
                      offeredPrice: selectedDemandForMatch.demand.priceRangeMax - 20,
                      deliveryLocation: selectedDemandForMatch.demand.deliveryLocation,
                      deliveryDate: selectedDemandForMatch.demand.requiredByDate,
                      farmerName: 'Sardar Ram Singh',
                      farmerLocation: 'Village Taraori, Karnal, Haryana',
                      paymentTerms: selectedDemandForMatch.demand.paymentTerms
                    });
                    setIsContractModalOpen(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-extrabold text-xs transition shadow-xs flex items-center justify-center gap-1.5"
                >
                  <span>{lang === 'hi' ? 'सौदा स्वीकारें व कानूनी अनुबंध खोलें' : 'Confirm Deal & Open Agreement PDF'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-slate-500 space-y-2">
                <Building2 className="w-8 h-8 text-slate-300 mx-auto" />
                <p>{lang === 'hi' ? 'किसी भी कॉर्पोरेट मांग कार्ड पर "Explain Score" दबाकर एआई मिलान कारकों की जांच करें।' : 'Click "Explain Score" on any corporate demand card to inspect matching parameters.'}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          4. TAB 2: GROUP SELLING POOL
          ======================================================== */}
      {activeMarketTab === 'group-selling' && (
        <div className="space-y-4">
          <div className="ai-insight-panel p-5 flex items-start gap-3">
            <Users className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-white">
                {lang === 'hi' ? 'सामूहिक किसान एकत्रीकरण पूल (FPO Aggregation)' : 'Collective Farmer Supply Aggregation'}
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {lang === 'hi'
                  ? 'छोटे किसान मिलकर 1,000 क्विंटल का बड़ा ऑर्डर पूरा करते हैं ताकि कॉर्पोरेट बल्क प्रीमियम रेट मिल सके।'
                  : 'Smallholders aggregate partial volumes to satisfy corporate 1,000-quintal contracts at enterprise premium pricing.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groupPools.map((pool) => {
              const progressPercent = Math.round((pool.currentQuantity / pool.targetQuantity) * 100);

              return (
                <div key={pool.id} className="surface-elevated p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-extrabold text-sm text-white">{pool.crop} Collective Supply</h4>
                      <p className="text-xs text-slate-500">Corporate Buyer: <strong>{pool.buyerName}</strong></p>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-950 font-black text-xs font-mono">
                      ₹{pool.offeredRate}/Q Bulk Rate
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5 font-bold">
                      <span className="text-slate-600">Pool Progress:</span>
                      <span className="font-mono text-blue-300">
                        {pool.currentQuantity} / {pool.targetQuantity} Quintals ({progressPercent}%)
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-600 to-teal-500 rounded-full transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-600 border-t border-slate-100 pt-3">
                    <span>Participating Farmers: <strong className="text-white font-bold">{pool.committedFarmersCount}</strong></span>
                    <span>Deadline: <strong className="text-white font-bold">{pool.deadline}</strong></span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#f6faf7] border border-slate-800 flex items-center gap-3">
                    <input
                      type="number"
                      min="10"
                      max="500"
                      value={poolInputQty}
                      onChange={(e) => setPoolInputQty(e.target.value)}
                      className="w-24 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono font-bold"
                    />
                    <span className="text-xs text-slate-600 font-semibold">Quintals</span>

                    <button
                      onClick={() => joinGroupPool(pool.id, poolInputQty)}
                      className="ml-auto px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-bold text-xs transition shadow-xs"
                    >
                      {lang === 'hi' ? 'पूल में भाग लें' : 'Commit to Pool'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================
          5. TAB 3: SELL NOW VS STORE INTELLIGENCE
          ======================================================== */}
      {activeMarketTab === 'sell-vs-store' && (
        <div className="surface-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Scale className="w-6 h-6 text-amber-700" />
            <div>
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                {lang === 'hi' ? 'कटाई समय: तत्काल बिक्री बनाम 30 दिन गोदाम भंडारण अर्थशास्त्र' : 'Harvest Timing: Spot Sale vs Warehouse Storage Economics'}
              </h3>
              <p className="text-xs text-slate-600">
                Data-driven decision comparison taking carrying costs and moisture shrinkage into account.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-blue-950/20/70 border border-blue-500/40 space-y-3">
              <span className="px-2.5 py-1 rounded text-[10px] font-extrabold uppercase bg-emerald-200 text-emerald-950">
                Strategy A: Spot Sale at Harvest (Immediate)
              </span>
              <h4 className="font-black text-lg text-white">Direct Sale @ ₹2,320 / Quintal</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Liquidate 420 quintals immediately. Zero warehousing fees, zero weight loss through moisture shrinkage, and instant cash flow to settle seasonal credit lines.
              </p>
              <div className="p-3.5 rounded-xl bg-white border border-blue-500/30 text-xs space-y-1.5 font-mono shadow-xs">
                <div className="flex justify-between text-slate-300 font-semibold">
                  <span>Gross Realization:</span>
                  <span className="font-black text-blue-300">₹9,74,400</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Carrying Cost:</span>
                  <span>₹0</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-300 space-y-3">
              <span className="px-2.5 py-1 rounded text-[10px] font-extrabold uppercase bg-slate-200 text-white">
                Strategy B: Commercial Storage for 30 Days
              </span>
              <h4 className="font-black text-lg text-white">Projected Price: ₹2,410 / Quintal</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Warehouse storage costs ₹25/bag/month + 1.2% moisture shrinkage loss. Net price gain is insufficient to offset carrying charges.
              </p>
              <div className="p-3.5 rounded-xl bg-white border border-slate-800 text-xs space-y-1.5 font-mono shadow-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Projected Gross:</span>
                  <span>₹10,12,200</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Storage + Shrinkage:</span>
                  <span className="text-rose-700">-₹28,500</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-800 font-extrabold text-white">
                  <span>Net Estimated Margin:</span>
                  <span className="text-blue-800">₹9,83,700 (+₹9,300 only)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          6. TAB 4: LOGISTICS NET FREIGHT COMPARISON
          ======================================================== */}
      {activeMarketTab === 'logistics' && (
        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-blue-300" />
            <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
              {lang === 'hi' ? 'लॉजिस्टिक्स एवं परिवहन उपरांत शुद्ध मुनाफा' : 'Logistics & Net Transportation Comparison'}
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            Compare transportation distance and freight charges across local mandis and corporate procurement hubs.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-white border border-slate-800 shadow-xs space-y-2">
              <h4 className="font-black text-xs text-white">Local Karnal Mandi</h4>
              <p className="text-slate-500 text-[11px]">Distance: 18 km</p>
              <div className="pt-2 border-t border-slate-800 space-y-1">
                <div className="flex justify-between"><span>Gross Rate:</span><span>₹2,310/Q</span></div>
                <div className="flex justify-between"><span>Freight Cost:</span><span className="text-rose-700">-₹45/Q</span></div>
                <div className="flex justify-between font-black pt-1 border-t border-slate-800 text-white">
                  <span>Net Realized:</span>
                  <span>₹2,265/Q</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-950/20 border-2 border-blue-400 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-black text-xs text-emerald-950">ITC Procurement Hub</h4>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-200 text-emerald-950 font-black">BEST NET</span>
              </div>
              <p className="text-slate-600 text-[11px]">Distance: 42 km</p>
              <div className="pt-2 border-t border-blue-500/30 space-y-1">
                <div className="flex justify-between"><span>Gross Rate:</span><span>₹2,360/Q</span></div>
                <div className="flex justify-between"><span>Freight Cost:</span><span className="text-rose-700">-₹45/Q</span></div>
                <div className="flex justify-between font-black pt-1 border-t border-blue-500/30 text-emerald-950">
                  <span>Net Realized:</span>
                  <span className="text-blue-300 text-sm">₹2,315/Q (+₹50/Q extra)</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-800 shadow-xs space-y-2">
              <h4 className="font-black text-xs text-white">Khanna Distant Mandi</h4>
              <p className="text-slate-500 text-[11px]">Distance: 125 km</p>
              <div className="pt-2 border-t border-slate-800 space-y-1">
                <div className="flex justify-between"><span>Gross Rate:</span><span>₹2,380/Q</span></div>
                <div className="flex justify-between"><span>Freight Cost:</span><span className="text-rose-700">-₹160/Q</span></div>
                <div className="flex justify-between font-black pt-1 border-t border-slate-800 text-white">
                  <span>Net Realized:</span>
                  <span>₹2,220/Q (Lower profit)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Post Demand Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-3xl bg-white border border-slate-800 p-6 shadow-2xl">
            <h3 className="text-base font-extrabold text-white mb-1">
              {lang === 'hi' ? 'कॉर्पोरेट कृषि उपज मांग प्रकाशित करें' : 'Publish Corporate Commodity Demand'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {lang === 'hi' ? 'आवश्यक मात्रा व गुणवत्ता दर्ज करें। नजदीकी सत्यापित किसानों को त्वरित मिलान अलर्ट मिलेगा।' : 'Enter required specifications. Nearby qualified farmers will receive verified matching alerts.'}
            </p>

            <form onSubmit={handlePostDemand} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-200 font-bold block mb-1">Company / Enterprise Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Britannia / Adani Wilmar / Agro Mill"
                  value={newDemand.buyerName}
                  onChange={(e) => setNewDemand({ ...newDemand, buyerName: e.target.value })}
                  className="w-full bg-[#f7faf8] border border-slate-300 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-200 font-bold block mb-1">Crop Needed:</label>
                  <select
                    value={newDemand.cropName}
                    onChange={(e) => setNewDemand({ ...newDemand, cropName: e.target.value })}
                    className="w-full bg-[#f7faf8] border border-slate-300 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-emerald-600"
                  >
                    <option value="Wheat (गेहूं)">Wheat (गेहूं)</option>
                    <option value="Paddy / Rice (धान)">Paddy / Rice (धान)</option>
                    <option value="Mustard (सरसों)">Mustard (सरसों)</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-200 font-bold block mb-1">Quantity (Quintals):</label>
                  <input
                    type="number"
                    value={newDemand.requiredQuantityQuintals}
                    onChange={(e) => setNewDemand({ ...newDemand, requiredQuantityQuintals: Number(e.target.value) })}
                    className="w-full bg-[#f7faf8] border border-slate-300 rounded-xl px-3 py-2 text-white font-bold font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-200 font-bold block mb-1">Max Price (₹/Q):</label>
                  <input
                    type="number"
                    value={newDemand.priceRangeMax}
                    onChange={(e) => setNewDemand({ ...newDemand, priceRangeMax: Number(e.target.value) })}
                    className="w-full bg-[#f7faf8] border border-slate-300 rounded-xl px-3 py-2 text-white font-bold font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-slate-200 font-bold block mb-1">Deadline Date:</label>
                  <input
                    type="date"
                    value={newDemand.requiredByDate}
                    onChange={(e) => setNewDemand({ ...newDemand, requiredByDate: e.target.value })}
                    className="w-full bg-[#f7faf8] border border-slate-300 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-300 font-bold"
                >
                  {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-black shadow-xs"
                >
                  {lang === 'hi' ? 'मांग प्रकाशित करें' : 'Publish Demand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <MarketInsights />
    </div>
  );
}
