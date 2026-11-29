import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { 
  X, 
  Printer, 
  Download, 
  FileCheck, 
  ShieldCheck, 
  Building2, 
  UserCheck, 
  Calendar,
  CheckCircle2
} from 'lucide-react';

export default function ContractPDFModal() {
  const { lang } = useLanguage();
  const { isContractModalOpen, setIsContractModalOpen, activeContractDeal } = useApp();

  if (!isContractModalOpen) return null;

  const deal = activeContractDeal || {
    id: 'CS360-AGRI-2026-8841',
    buyerName: 'ITC Agri-Business Division',
    cropName: 'Wheat (गेहूं - Sharbati / HD-3086)',
    qualityGrade: 'Grade A (Moisture < 12.5%)',
    offeredQuantity: 420,
    offeredPrice: 2360,
    deliveryLocation: 'ITC Procurement Hub, GT Road, Karnal',
    deliveryDate: '2026-11-12',
    farmerName: 'Sardar Ram Singh (सरदार राम सिंह)',
    farmerLocation: 'Village Taraori, Karnal, Haryana',
    paymentTerms: '100% Direct Bank Transfer within 48h of automated weighment'
  };

  const grossTotal = deal.offeredQuantity * deal.offeredPrice;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-[#0d2119] rounded-3xl border border-slate-800 p-6 shadow-2xl my-8">
        {/* Modal Controls Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 print:hidden">
          <div className="flex items-center gap-2 text-blue-300 font-bold text-sm">
            <FileCheck className="w-5 h-5 text-blue-400" />
            <span>{lang === 'hi' ? 'द्विभाषी कानूनी कृषि अनुबंध (सत्यापित)' : 'Bilingual Digital Contract Farming Agreement'}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-[#1b7a54] text-white font-semibold text-xs shadow-xs transition"
            >
              <Printer className="w-4 h-4" />
              <span>{lang === 'hi' ? 'प्रिंट / पीडीएफ डाउनलोड' : 'Print / Save PDF'}</span>
            </button>
            <button
              onClick={() => setIsContractModalOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-300 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Contract Document */}
        <div id="printable-contract" className="mt-4 p-6 bg-slate-50 text-slate-200 rounded-2xl border border-slate-800 text-xs space-y-5 print:bg-[#0d2119] print:text-black print:border-none print:p-0">
          {/* Header */}
          <div className="text-center border-b border-slate-800 pb-4">
            <div className="flex items-center justify-center gap-2 mb-1">
              <ShieldCheck className="w-6 h-6 text-blue-400 print:text-black" />
              <h2 className="text-lg font-extrabold tracking-tight uppercase text-white print:text-black">
                CropShield 360 Verified Agricultural Sales Agreement
              </h2>
            </div>
            <p className="text-[11px] text-slate-500 print:text-gray-600">
              Contract Farming & Direct Procurement Agreement pursuant to Model Agricultural Produce Acts
            </p>
            <span className="inline-block mt-2 font-mono text-[11px] px-3 py-1 rounded-md bg-emerald-100/80 border border-blue-500/40 text-emerald-900 font-bold print:border-black print:text-black">
              AGREEMENT REF NO: {deal.id}
            </span>
          </div>

          {/* Parties Involved */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-800 pb-4">
            <div className="p-3.5 rounded-xl bg-[#0d2119] border border-slate-800 print:bg-gray-50 print:border-gray-300">
              <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider block mb-1">
                FIRST PARTY (THE BUYER / खरीदार):
              </span>
              <p className="font-bold text-white text-sm print:text-black">{deal.buyerName}</p>
              <p className="text-slate-500 print:text-gray-700 mt-0.5">Corporate FMCG & Procurement License: AGR-2021-99812</p>
              <p className="text-slate-500 print:text-gray-700">Delivery Hub: {deal.deliveryLocation}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0d2119] border border-slate-800 print:bg-gray-50 print:border-gray-300">
              <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider block mb-1">
                SECOND PARTY (THE PRODUCER / किसान):
              </span>
              <p className="font-bold text-white text-sm print:text-black">{deal.farmerName}</p>
              <p className="text-slate-500 print:text-gray-700 mt-0.5">Location: {deal.farmerLocation}</p>
              <p className="text-slate-500 print:text-gray-700">CropShield Registered Farmer ID: CS-HR-7891</p>
            </div>
          </div>

          {/* Commercial Terms Table */}
          <div>
            <h4 className="font-bold text-sm text-white print:text-black mb-2 uppercase">
              1. Agreed Specifications & Pricing (अनुबंधित मात्रा व मूल्य)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse border border-slate-800 print:border-black">
                <thead>
                  <tr className="bg-slate-100 text-slate-300 print:bg-gray-200 print:text-black font-semibold text-[11px]">
                    <th className="p-2 border border-slate-800 print:border-black">Commodity & Variety</th>
                    <th className="p-2 border border-slate-800 print:border-black">Quality Standard</th>
                    <th className="p-2 border border-slate-800 print:border-black">Agreed Quantity</th>
                    <th className="p-2 border border-slate-800 print:border-black">Rate / Quintal</th>
                    <th className="p-2 border border-slate-800 print:border-black">Gross Transaction Value</th>
                  </tr>
                </thead>
                <tbody className="text-slate-200">
                  <tr className="bg-[#0d2119]">
                    <td className="p-2 border border-slate-800 print:border-black font-semibold">{deal.cropName}</td>
                    <td className="p-2 border border-slate-800 print:border-black">{deal.qualityGrade}</td>
                    <td className="p-2 border border-slate-800 print:border-black font-mono">{deal.offeredQuantity} Quintals</td>
                    <td className="p-2 border border-slate-800 print:border-black font-mono font-bold text-blue-400 print:text-black">₹{deal.offeredPrice}</td>
                    <td className="p-2 border border-slate-800 print:border-black font-mono font-bold text-white print:text-black">₹{grossTotal.toLocaleString('en-IN')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Legal Terms & Conditions */}
          <div className="space-y-2 border-b border-slate-800 pb-4 text-[11px] leading-relaxed text-slate-600 print:text-gray-800">
            <h4 className="font-bold text-white print:text-black uppercase">
              2. Terms, Verification & Settlement Clauses (नियम एवं शर्तें)
            </h4>
            <p>
              • <strong>Weighment & Inspection:</strong> Automated weighbridge at delivery center. Moisture standard shall not exceed 12.5%. Foreign matter allowance max 1.0%.
            </p>
            <p>
              • <strong>Payment Escrow:</strong> The Buyer agrees to disburse 100% of the sale value directly to the Farmer's verified bank account within 48 hours of gate receipt slip generation.
            </p>
            <p>
              • <strong>Force Majeure / Climate Protection:</strong> If severe weather impacts harvest prior to delivery date ({deal.deliveryDate}), both parties agree to CropShield 360 fair recovery triage terms without penalty.
            </p>
          </div>

          {/* Signatures & Verification Seal */}
          <div className="grid grid-cols-2 gap-8 pt-4">
            <div className="border-t border-slate-800 print:border-black pt-2 text-center">
              <span className="font-bold text-white print:text-black block">Digitally Signed by Buyer</span>
              <span className="text-[10px] text-slate-500 print:text-gray-600 block mt-0.5">Authorised Signatory, {deal.buyerName}</span>
              <span className="inline-block mt-2 px-2.5 py-1 rounded bg-emerald-100 text-blue-300 font-mono text-[10px] font-semibold print:text-black">
                ✓ Cryptographic SHA-256 Verified
              </span>
            </div>

            <div className="border-t border-slate-800 print:border-black pt-2 text-center">
              <span className="font-bold text-white print:text-black block">Signed by Producer / Farmer</span>
              <span className="text-[10px] text-slate-500 print:text-gray-600 block mt-0.5">{deal.farmerName}</span>
              <span className="inline-block mt-2 px-2.5 py-1 rounded bg-emerald-100 text-blue-300 font-mono text-[10px] font-semibold print:text-black">
                ✓ Aadhaar e-Sign Confirmed
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
