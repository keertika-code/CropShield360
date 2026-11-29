import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { X, Building2, Check, Sparkles, AlertCircle } from 'lucide-react';

export default function CreateDemandModal({ isOpen, onClose }) {
  const { lang } = useLanguage();
  const { addCompanyDemand } = useApp();

  const [companyName, setCompanyName] = useState('ITC Agri-Business Division');
  const [cropName, setCropName] = useState('Wheat (गेहूं)');
  const [variety, setVariety] = useState('HD-3086 / Sharbati');
  const [quantity, setQuantity] = useState('500');
  const [qualityGrade, setQualityGrade] = useState('Grade A');
  const [priceMin, setPriceMin] = useState('2340');
  const [priceMax, setPriceMax] = useState('2400');
  const [deliveryLocation, setDeliveryLocation] = useState('ITC Procurement Hub, Karnal');
  const [maxRadiusKm, setMaxRadiusKm] = useState('50');
  const [deadline, setDeadline] = useState('2026-11-25');
  const [paymentTerms, setPaymentTerms] = useState('100% Escrow Bank Transfer upon Digital Weighment');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    addCompanyDemand({
      buyerName: companyName,
      cropName,
      variety,
      requiredQuantityQuintals: Number(quantity),
      qualityGrade,
      priceRangeMin: Number(priceMin),
      priceRangeMax: Number(priceMax),
      deliveryLocation,
      maxRadiusKm: Number(maxRadiusKm),
      requiredByDate: deadline,
      paymentTerms
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-3xl bg-[#0d2119] dark:bg-slate-900 border border-slate-800 dark:border-slate-800 p-5 sm:p-7 shadow-2xl text-white dark:text-slate-100 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Post Corporate Purchase Demand</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Lock guaranteed rates with verified regional farmers</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 dark:text-slate-300 font-semibold block mb-1">Company / Enterprise:</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-xl px-3 py-2 text-white dark:text-white font-medium focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-slate-300 dark:text-slate-300 font-semibold block mb-1">Target Crop:</label>
              <select
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-xl px-3 py-2 text-white dark:text-white font-medium focus:outline-none focus:border-blue-500"
              >
                <option value="Wheat (गेहूं)">Wheat (गेहूं)</option>
                <option value="Basmati Rice (धान)">Basmati Rice (धान)</option>
                <option value="Mustard (सरसों)">Mustard (सरसों)</option>
                <option value="Potato (आलू)">Potato (आलू)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 dark:text-slate-300 font-semibold block mb-1">Required Volume (Quintals):</label>
              <input
                type="number"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-xl px-3 py-2 text-white dark:text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-slate-300 dark:text-slate-300 font-semibold block mb-1">Quality Grade:</label>
              <select
                value={qualityGrade}
                onChange={(e) => setQualityGrade(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-xl px-3 py-2 text-white dark:text-white font-medium focus:outline-none focus:border-blue-500"
              >
                <option value="Grade A">Grade A (Premium Export Quality)</option>
                <option value="Grade A/B">Grade A/B (Commercial Processing)</option>
                <option value="Standard">Standard Mill Quality</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 dark:text-slate-300 font-semibold block mb-1">Min Offered Price (₹/Q):</label>
              <input
                type="number"
                required
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-xl px-3 py-2 text-white dark:text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-slate-300 dark:text-slate-300 font-semibold block mb-1">Max Ceiling Price (₹/Q):</label>
              <input
                type="number"
                required
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-xl px-3 py-2 text-white dark:text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 dark:text-slate-300 font-semibold block mb-1">Delivery Hub Location:</label>
              <input
                type="text"
                required
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-xl px-3 py-2 text-white dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-slate-300 dark:text-slate-300 font-semibold block mb-1">Max Radius (km):</label>
              <input
                type="number"
                required
                value={maxRadiusKm}
                onChange={(e) => setMaxRadiusKm(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-xl px-3 py-2 text-white dark:text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-300 dark:text-slate-300 font-semibold block mb-1">Escrow Payment Terms:</label>
            <input
              type="text"
              required
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-xl px-3 py-2 text-white dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 dark:border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-300 font-semibold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Publish Demand to Farmer Network</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
