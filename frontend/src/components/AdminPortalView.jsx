import React, { useState } from 'react';
import { AdminInsights } from './insights/PageInsights';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import AdminLiveStats from './AdminLiveStats';
import { 
  ShieldCheck, 
  Users, 
  Building2, 
  Activity, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Search, 
  TrendingUp, 
  DollarSign, 
  FileCheck, 
  Filter,
  Eye,
  Lock
} from 'lucide-react';

export default function AdminPortalView() {
  const { lang } = useLanguage();
  const { demands, crops } = useApp();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'verification', 'analytics', 'moderation'

  const companiesList = [
    { name: 'ITC Agri-Business Division', gst: '06AAACI1681G1Z0', location: 'Karnal, Haryana', status: 'VERIFIED', creditScore: 'AAA', volume: '1,400 MT' },
    { name: 'Patanjali Foods Limited', gst: '05AAACP1240F1ZG', location: 'Haridwar, Uttarakhand', status: 'VERIFIED', creditScore: 'AA+', volume: '2,200 MT' },
    { name: 'Adani Wilmar Agri-Commodities', gst: '24AAACA1291B1Z3', location: 'Panipat, Haryana', status: 'VERIFIED', creditScore: 'AAA', volume: '950 MT' },
    { name: 'Kissan Agro Processing LLP', gst: '07AAAFK8921J1ZV', location: 'Alwar, Rajasthan', status: 'PENDING_AUDIT', creditScore: 'A', volume: '300 MT' }
  ];

  return (
    <div className="space-y-6">
      {/* Admin Executive Header */}
      <div className="hero-navy-card rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>CropShield 360 National Operations Control Room</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Platform Administration & Escrow Verification
          </h1>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Monitor real-time regional climate risk dissemination, corporate buyer KYC audits, escrow allocations, and collective farmer procurement pools across Haryana, Punjab, UP & Rajasthan.
          </p>
        </div>

        <div className="flex gap-2">
          {['overview', 'verification', 'analytics'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition ${
                activeTab === tab
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Live KPI Metrics (admin-only, from the database) */}
      <AdminLiveStats />

      {/* Corporate Verification Table */}
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-400 dark:text-blue-400" />
            <h3 className="font-extrabold text-sm sm:text-base text-white dark:text-white uppercase tracking-wide">
              Corporate Buyer Verification Registry
            </h3>
          </div>
          <span className="text-xs font-bold text-slate-500">Direct Procurement Governance</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3 rounded-l-xl">Enterprise Name</th>
                <th className="p-3">GST & Tax ID</th>
                <th className="p-3">Procurement Hub</th>
                <th className="p-3">Credit Rating</th>
                <th className="p-3">Status</th>
                <th className="p-3 rounded-r-xl text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {companiesList.map((c, i) => (
                <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-white dark:text-white">{c.name}</td>
                  <td className="p-3 font-mono text-slate-500">{c.gst}</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">{c.location}</td>
                  <td className="p-3 font-mono font-bold text-blue-400">{c.creditScore}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      c.status === 'VERIFIED'
                        ? 'bg-emerald-100 dark:bg-slate-900 text-blue-300 dark:text-blue-300 border border-blue-500/40'
                        : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300'
                    }`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-300 dark:text-slate-300 font-semibold text-[11px] transition">
                      Audit Dossier
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <AdminInsights />
    </div>
  );
}
