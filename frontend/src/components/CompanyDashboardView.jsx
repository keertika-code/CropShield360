import React, { useState } from 'react';
import { BuyerInsights } from './insights/PageInsights';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  Plus, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Scale, 
  Truck, 
  FileText, 
  TrendingUp, 
  Users, 
  ArrowUpRight,
  ShieldCheck,
  Search,
  Filter
} from 'lucide-react';
import CreateDemandModal from './CreateDemandModal';

export default function CompanyDashboardView() {
  const { lang } = useLanguage();
  const { demands, deals, setActiveContractDeal, setIsContractModalOpen } = useApp();
  const { currentUser } = useAuth();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Top Banner: Corporate Procurement Cockpit */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-950 via-slate-900 to-slate-950 p-6 sm:p-8 text-white border border-blue-500/30 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold">
              <Building2 className="w-3.5 h-3.5" />
              <span>Verified Corporate FMCG / Processing Terminal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              Direct Farmer Sourcing & Procurement Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Match upfront factory processing requirements directly with verified regional clusters (Karnal, Kurukshetra, Kaithal). Zero intermediary markup, automated quality verification, and direct digital escrow settlements.
            </p>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-950/60 transition flex items-center justify-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Post New Crop Demand</span>
          </button>
        </div>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="surface-card p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Active Demands</span>
          <span className="text-2xl font-black text-white dark:text-white font-mono">{demands.length}</span>
          <span className="text-[11px] text-blue-400 font-semibold block">100% Verified</span>
        </div>
        <div className="surface-card p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Matched Farmers</span>
          <span className="text-2xl font-black text-white dark:text-white font-mono">142</span>
          <span className="text-[11px] text-blue-600 font-semibold block">Within 45 km radius</span>
        </div>
        <div className="surface-card p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Target Procurement</span>
          <span className="text-2xl font-black text-white dark:text-white font-mono">2,450 Q</span>
          <span className="text-[11px] text-slate-500 font-mono block">68% committed</span>
        </div>
        <div className="surface-card p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Escrow Deposited</span>
          <span className="text-2xl font-black text-blue-400 dark:text-blue-400 font-mono">₹57.8L</span>
          <span className="text-[11px] text-blue-400 font-semibold block">Safe & Protected</span>
        </div>
      </div>

      {/* Published Demands List */}
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-600" />
            <h3 className="font-extrabold text-sm sm:text-base text-white dark:text-white uppercase tracking-wide">
              Active Corporate Purchase Demands
            </h3>
          </div>
          <span className="text-xs font-bold text-slate-500">Live on Farmer Network</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {demands.map((demand) => (
            <div key={demand.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-800 dark:border-slate-800 space-y-3 hover:border-blue-400 transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-white dark:text-white truncate block">{demand.buyerName}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {demand.qualityGrade}
                </span>
              </div>

              <div>
                <h4 className="text-base font-black text-white dark:text-white">{demand.cropName}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Target: <strong>{demand.requiredQuantityQuintals} Quintals</strong></p>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-800 dark:border-slate-800 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Rate Range:</span>
                  <span className="font-mono font-bold text-blue-400">₹{demand.priceRangeMin} – ₹{demand.priceRangeMax}/Q</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Hub:</span>
                  <span className="text-slate-300 dark:text-slate-300 truncate max-w-[150px]">{demand.deliveryLocation}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveContractDeal({
                    id: `CS360-DEAL-${Date.now().toString().slice(-4)}`,
                    buyerName: demand.buyerName,
                    cropName: demand.cropName,
                    qualityGrade: demand.qualityGrade,
                    offeredQuantity: demand.requiredQuantityQuintals,
                    offeredPrice: demand.priceRangeMax,
                    deliveryLocation: demand.deliveryLocation,
                    deliveryDate: demand.requiredByDate,
                    farmerName: 'Sardar Ram Singh (Lead Cluster Producer)',
                    farmerLocation: 'Village Taraori, Karnal, Haryana',
                    paymentTerms: demand.paymentTerms
                  });
                  setIsContractModalOpen(true);
                }}
                className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-xs flex items-center justify-center gap-1.5"
              >
                <span>Draft Escrow Contract</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <CreateDemandModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
      <BuyerInsights />
    </div>
  );
}
