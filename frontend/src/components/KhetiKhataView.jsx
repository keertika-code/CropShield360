import LiveMandiPanel from './LiveMandiPanel';
import { LedgerInsights } from './insights/PageInsights';
import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { MANDI_BHAV_DATA } from '../data/mockData';
import { 
  BookOpen, 
  TrendingUp, 
  CreditCard, 
  ShieldCheck, 
  Plus, 
  ArrowUpRight, 
  Calendar,
  CheckCircle2,
  DollarSign
} from 'lucide-react';

export default function KhetiKhataView() {
  const { lang, t } = useLanguage();
  const { 
    khataEntries, 
    addKhataEntry, 
    totalExpenses, 
    totalIncome, 
    netFarmProfit, 
    profitPerAcre 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState('ledger');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEntry, setNewEntry] = useState({
    type: 'expense',
    category: 'Fertilizer (खाद)',
    amount: '',
    description: ''
  });

  const [loanAcres, setLoanAcres] = useState(8.5);
  const [loanCropType, setLoanCropType] = useState('wheat');
  const [insAcres, setInsAcres] = useState(8.5);
  const [insCropSeason, setInsCropSeason] = useState('rabi');

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newEntry.amount) return;
    addKhataEntry({
      ...newEntry,
      amount: Number(newEntry.amount)
    });
    setShowAddModal(false);
    setNewEntry({ type: 'expense', category: 'Fertilizer (खाद)', amount: '', description: '' });
  };

  // Calculations
  const scaleOfFinance = loanCropType === 'wheat' ? 32000 : 36000;
  const baseCropLoan = loanAcres * scaleOfFinance;
  const postHarvestAllowance = baseCropLoan * 0.10;
  const farmMaintenanceAllowance = baseCropLoan * 0.20;
  const totalKCCLimit = Math.round(baseCropLoan + postHarvestAllowance + farmMaintenanceAllowance);

  const sumInsuredPerAcre = insCropSeason === 'rabi' ? 35000 : 42000;
  const totalSumInsured = insAcres * sumInsuredPerAcre;
  const farmerPremiumRate = insCropSeason === 'rabi' ? 0.015 : 0.020;
  const farmerPayablePremium = Math.round(totalSumInsured * farmerPremiumRate);
  const govtSubsidyShare = Math.round(totalSumInsured * 0.12 - farmerPayablePremium);

  const mandi = MANDI_BHAV_DATA[0];
  const prices = mandi.historical30Days;
  const maxPrice = Math.max(...prices);
  const minPrice = Math.min(...prices);

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. HEADER BANNER WITH EXECUTIVE FINANCIAL TILES
          ======================================================== */}
      <div className="hero-navy-card p-6">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {t.khata.title}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500 text-slate-950 uppercase tracking-wider">
                Financial Operations
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              {t.khata.subtitle}
            </p>
          </div>

          {/* Financial KPI Summary */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-[#07130e]/80 border border-blue-500/20">
              <span className="text-[10px] text-slate-400 block font-bold uppercase">{t.khata.totalExpense}</span>
              <span className="text-sm font-black text-rose-300 font-mono">₹{totalExpenses.toLocaleString('en-IN')}</span>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-[#07130e]/80 border border-blue-500/20">
              <span className="text-[10px] text-slate-400 block font-bold uppercase">{t.khata.totalIncome}</span>
              <span className="text-sm font-black text-white font-mono">₹{totalIncome.toLocaleString('en-IN')}</span>
            </div>
            <div className="px-4 py-2 rounded-xl bg-blue-500/20 border border-blue-500/40">
              <span className="text-[10px] text-blue-300 block font-black uppercase">{t.khata.netProfit}</span>
              <span className="text-sm font-black text-blue-300 font-mono">₹{netFarmProfit.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          2. SUB-NAVIGATION TABS
          ======================================================== */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveSubTab('ledger')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeSubTab === 'ledger' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{lang === 'hi' ? 'डिजिटल खेती बहीखाता (लेज़र)' : 'Digital Farm Ledger'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('mandi')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeSubTab === 'mandi' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>{lang === 'hi' ? 'एपीएमसी मंडी भाव एवं 30-दिवसीय ट्रेंड' : 'Mandi Bhav & 30-Day Trend'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('loan')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeSubTab === 'loan' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>{lang === 'hi' ? 'केसीसी फसल ऋण अनुमानक' : 'KCC Crop Loan Estimator'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('insurance')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeSubTab === 'insurance' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{lang === 'hi' ? 'पीएमएफबीवाई फसल बीमा कैलकुलेटर' : 'PMFBY Crop Insurance Calculator'}</span>
        </button>
      </div>

      {/* ========================================================
          3. TAB 1: LEDGER
          ======================================================== */}
      {activeSubTab === 'ledger' && (
        <div className="surface-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
            <div>
              <h3 className="font-extrabold text-sm text-white">Farm Accounting Journal</h3>
              <p className="text-xs text-slate-500">Record all seed, fertilizer, diesel, labour, and harvest sales.</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-extrabold text-xs transition shadow-xs"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Record Transaction</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase text-[10px]">
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Description</th>
                  <th className="py-3 px-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {khataEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-900 transition">
                    <td className="py-3 px-3 font-mono text-slate-500">{entry.date}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        entry.type === 'income' 
                          ? 'bg-emerald-100 text-emerald-900 border border-blue-500/40' 
                          : 'bg-rose-100 text-rose-900 border border-rose-300'
                      }`}>
                        {entry.type}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-white">{entry.category}</td>
                    <td className="py-3 px-3 text-slate-600">{entry.description}</td>
                    <td className={`py-3 px-3 text-right font-mono font-black ${
                      entry.type === 'income' ? 'text-blue-300' : 'text-rose-700'
                    }`}>
                      {entry.type === 'income' ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================
          4. TAB 2: MANDI TRENDLINE
          ======================================================== */}
      {activeSubTab === 'mandi' && <LiveMandiPanel />}
      {activeSubTab === 'mandi' && (
        <div className="surface-card p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-sm text-white">APMC Mandi Bhav & 30-Day Trendline</h3>
              <p className="text-xs text-slate-500">Real-time modal wholesale prices in North Indian agricultural hubs.</p>
            </div>
            <span className="px-3.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-950 font-mono font-black text-xs border border-blue-500/40">
              Karnal Mandi: ₹2,310 / Q (▲ ₹20 today)
            </span>
          </div>

          {/* SVG Clean Line Chart */}
          <div className="p-4 rounded-2xl bg-[#0d2119] border border-slate-800 shadow-xs">
            <span className="text-[11px] font-black text-slate-300 uppercase tracking-wider block mb-2">
              Wheat (HD-3086) 30-Day Wholesale Price Trajectory (₹ / Quintal):
            </span>
            <div className="h-44 w-full relative">
              <svg className="w-full h-full" viewBox="0 0 500 120" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGradLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1b7a54" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#1b7a54" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d={`M 0,120 ${prices.map((p, idx) => {
                    const x = (idx / (prices.length - 1)) * 500;
                    const y = 120 - ((p - minPrice) / (maxPrice - minPrice || 1)) * 90 - 15;
                    return `L ${x},${y}`;
                  }).join(' ')} L 500,120 Z`}
                  fill="url(#chartGradLight)"
                />
                <path
                  d={prices.map((p, idx) => {
                    const x = (idx / (prices.length - 1)) * 500;
                    const y = 120 - ((p - minPrice) / (maxPrice - minPrice || 1)) * 90 - 15;
                    return `${idx === 0 ? 'M' : 'L'} ${x},${y}`;
                  }).join(' ')}
                  fill="none"
                  stroke="#1b7a54"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {prices.map((p, idx) => {
                  const x = (idx / (prices.length - 1)) * 500;
                  const y = 120 - ((p - minPrice) / (maxPrice - minPrice || 1)) * 90 - 15;
                  return (
                    <circle
                      key={idx}
                      cx={x}
                      cy={y}
                      r="3.5"
                      fill="#ffffff"
                      stroke="#1b7a54"
                      strokeWidth="2.5"
                    />
                  );
                })}
              </svg>
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-2 font-semibold">
              <span>30 Days Ago (₹2,220)</span>
              <span>15 Days Ago (₹2,275)</span>
              <span className="text-blue-300 font-black">Today (₹2,310)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {MANDI_BHAV_DATA.map((item, idx) => (
              <div key={idx} className="metric-tile space-y-1">
                <span className="font-extrabold text-white block text-xs">{item.mandiName}</span>
                <span className="text-slate-500 text-[11px] block">{item.crop}</span>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 font-mono">
                  <span className="text-blue-300 font-black text-sm">₹{item.todayPrice} / Q</span>
                  <span className="text-slate-400 text-[11px]">Freight: ₹{item.transportCostPerQ}/Q</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          5. TAB 3: KCC LOAN
          ======================================================== */}
      {activeSubTab === 'loan' && (
        <div className="surface-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <CreditCard className="w-6 h-6 text-blue-300" />
            <div>
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                Fasal Loan / Kisan Credit Card (KCC) Limit Estimator
              </h3>
              <p className="text-xs text-slate-500">Calculated in strict compliance with RBI / NABARD Scale of Finance norms.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-6 p-5 rounded-2xl bg-slate-900 border border-[#d2e4da] space-y-3.5 text-xs">
              <div>
                <label className="text-slate-200 font-bold block mb-1">Cultivated Landholding (एकड़):</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  step="0.5"
                  value={loanAcres}
                  onChange={(e) => setLoanAcres(Number(e.target.value))}
                  className="w-full bg-[#0d2119] border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-200 font-bold block mb-1">Primary Crop:</label>
                <select
                  value={loanCropType}
                  onChange={(e) => setLoanCropType(e.target.value)}
                  className="w-full bg-[#0d2119] border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                >
                  <option value="wheat">Wheat (गेहूं - Scale: ₹32,000 / Acre)</option>
                  <option value="paddy">Basmati Paddy (धान - Scale: ₹36,000 / Acre)</option>
                </select>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0d2119] border border-slate-800 text-[11px] text-slate-300 space-y-1 shadow-xs">
                <p>• Scale of Finance: <strong>₹{scaleOfFinance.toLocaleString('en-IN')} / acre</strong></p>
                <p>• Post-Harvest Allowance: <strong>+10%</strong></p>
                <p>• Farm Asset Maintenance: <strong>+20%</strong></p>
                <p>• Subsidized Effective Interest Rate: <strong>4% p.a.</strong> with prompt repayment</p>
              </div>
            </div>

            <div className="md:col-span-6 p-6 rounded-2xl surface-elevated flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-300 tracking-wider block mb-1">
                  Indicative 1-Year KCC Credit Limit
                </span>
                <span className="text-3xl font-black text-blue-400 font-mono block">
                  ₹{totalKCCLimit.toLocaleString('en-IN')}
                </span>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  * Indicative limit for {loanAcres} acres of {loanCropType}. Formal sanction is processed by public/private sector banks subject to Jamabandi/Khatauni verification.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800 text-xs">
                <span className="text-slate-200 font-bold block mb-1">Required Documents:</span>
                <div className="flex flex-wrap gap-1.5 text-[11px] text-emerald-950 font-semibold">
                  <span className="px-2 py-0.5 rounded bg-blue-950/20 border border-blue-500/40">Aadhaar Card</span>
                  <span className="px-2 py-0.5 rounded bg-blue-950/20 border border-blue-500/40">Land Records (RoR)</span>
                  <span className="px-2 py-0.5 rounded bg-blue-950/20 border border-blue-500/40">Bank Passbook</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          6. TAB 4: PMFBY INSURANCE
          ======================================================== */}
      {activeSubTab === 'insurance' && (
        <div className="surface-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-blue-300" />
            <div>
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                Pradhan Mantri Fasal Bima Yojana (PMFBY) Calculator
              </h3>
              <p className="text-xs text-slate-500">Government subsidized risk coverage against drought, flood, hailstorm, and post-harvest cyclone.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-6 p-5 rounded-2xl bg-slate-900 border border-[#d2e4da] space-y-3.5 text-xs">
              <div>
                <label className="text-slate-200 font-bold block mb-1">Insured Landholding (एकड़):</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  step="0.5"
                  value={insAcres}
                  onChange={(e) => setInsAcres(Number(e.target.value))}
                  className="w-full bg-[#0d2119] border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-200 font-bold block mb-1">Crop Season:</label>
                <select
                  value={insCropSeason}
                  onChange={(e) => setInsCropSeason(e.target.value)}
                  className="w-full bg-[#0d2119] border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                >
                  <option value="rabi">Rabi Season (Wheat/Mustard - 1.5% Farmer Share)</option>
                  <option value="kharif">Kharif Season (Paddy/Cotton - 2.0% Farmer Share)</option>
                </select>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0d2119] border border-slate-800 text-[11px] text-slate-300 space-y-1 shadow-xs">
                <p>• Sum Insured: <strong>₹{sumInsuredPerAcre.toLocaleString('en-IN')} / acre</strong></p>
                <p>• Farmer Premium Share: <strong>{farmerPremiumRate * 100}%</strong></p>
                <p>• Government Subsidy Absorption: <strong>Remaining 85-90% subsidized by Central & State</strong></p>
              </div>
            </div>

            <div className="md:col-span-6 p-6 rounded-2xl surface-elevated flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                  Total Crop Coverage Value
                </span>
                <span className="text-2xl font-black text-white font-mono block mb-3">
                  ₹{totalSumInsured.toLocaleString('en-IN')}
                </span>

                <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-500/40">
                  <span className="text-[10px] uppercase font-bold text-blue-300 tracking-wider block">
                    Farmer's Payable Premium (Only):
                  </span>
                  <span className="text-2xl font-black text-blue-400 font-mono">
                    ₹{farmerPayablePremium.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-slate-600 block mt-1 font-medium">
                    Government absorbs ₹{govtSubsidyShare.toLocaleString('en-IN')} subsidy on your behalf.
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 text-xs">
                <a
                  href="https://pmfby.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-extrabold flex items-center justify-center gap-1.5 transition shadow-xs"
                >
                  <span>Apply on Official PMFBY Portal</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-3xl bg-[#0d2119] border border-slate-800 p-6 shadow-2xl">
            <h3 className="text-base font-extrabold text-white mb-1">Add Farm Transaction</h3>
            <p className="text-xs text-slate-500 mb-4">Record expenses or crop sale revenue in your digital kheti khata.</p>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-200 font-bold block mb-1">Entry Type:</label>
                  <select
                    value={newEntry.type}
                    onChange={(e) => setNewEntry({ ...newEntry, type: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    <option value="expense">Expense (खर्च)</option>
                    <option value="income">Income (आय)</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-200 font-bold block mb-1">Amount (₹):</label>
                  <input
                    type="number"
                    required
                    placeholder="4500"
                    value={newEntry.amount}
                    onChange={(e) => setNewEntry({ ...newEntry, amount: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-200 font-bold block mb-1">Category:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Urea fertilizer, Tractor tillage, Diesel"
                  value={newEntry.category}
                  onChange={(e) => setNewEntry({ ...newEntry, category: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                />
              </div>

              <div>
                <label className="text-slate-200 font-bold block mb-1">Description:</label>
                <input
                  type="text"
                  placeholder="e.g. 5 bags bought from Karnal IFFCO center"
                  value={newEntry.description}
                  onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-300 font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-black"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <LedgerInsights />
    </div>
  );
}
