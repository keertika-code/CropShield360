import React, { useState } from 'react';
import { SevaInsights } from './insights/PageInsights';
import { useLanguage } from '../context/LanguageContext';
import { MACHINERY_LISTINGS, LABOUR_LISTINGS, GOVT_SCHEMES } from '../data/mockData';
import { 
  Wrench, 
  Users, 
  Landmark, 
  Leaf, 
  Award, 
  PhoneCall, 
  CheckCircle2, 
  ExternalLink,
  Sparkles,
  Zap
} from 'lucide-react';

export default function KrishiSevaView() {
  const { lang, t } = useLanguage();
  const [activeSevaTab, setActiveSevaTab] = useState('machinery');
  const [bookedItem, setBookedItem] = useState(null);

  const [dsrAcres, setDsrAcres] = useState(12);
  const [hasSolarPump, setHasSolarPump] = useState(true);
  const [hasResidueManagement, setHasResidueManagement] = useState(true);

  const [exportChecks, setExportChecks] = useState({
    mrlTested: true,
    moistureStandard: true,
    apedaRegistered: true,
    traceabilityBarcode: false,
    organicSoil: false
  });

  const dsrCredits = dsrAcres * 1.5;
  const solarCredits = hasSolarPump ? 3.5 : 0;
  const residueCredits = hasResidueManagement ? dsrAcres * 2.0 : 0;
  const totalCarbonCredits = Math.round(dsrCredits + solarCredits + residueCredits);
  const estimatedCarbonRevenue = totalCarbonCredits * 1200;

  let exportScore = 20;
  if (exportChecks.mrlTested) exportScore += 25;
  if (exportChecks.moistureStandard) exportScore += 20;
  if (exportChecks.apedaRegistered) exportScore += 15;
  if (exportChecks.traceabilityBarcode) exportScore += 10;
  if (exportChecks.organicSoil) exportScore += 10;

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. HEADER BANNER
          ======================================================== */}
      <div className="hero-navy-card p-6">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Wrench className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {t.seva.title}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500 text-slate-950 uppercase tracking-wider">
                Integrated Farm Utilities
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              {t.seva.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================
          2. SUB TABS
          ======================================================== */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveSevaTab('machinery')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeSevaTab === 'machinery' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>{lang === 'hi' ? 'ट्रैक्टर एवं कृषि यंत्र किराया' : 'Tractor & Machinery Rental'}</span>
        </button>

        <button
          onClick={() => setActiveSevaTab('labour')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeSevaTab === 'labour' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{lang === 'hi' ? 'कृषि श्रमिक दस्ता बुकिंग' : 'Labour Booking Exchange'}</span>
        </button>

        <button
          onClick={() => setActiveSevaTab('schemes')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeSevaTab === 'schemes' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>{lang === 'hi' ? 'सरकारी योजनाएं एवं सब्सिडी' : 'Government Schemes'}</span>
        </button>

        <button
          onClick={() => setActiveSevaTab('carbon')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeSevaTab === 'carbon' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Leaf className="w-4 h-4" />
          <span>{lang === 'hi' ? 'कार्बन क्रेडिट आय' : 'Carbon Credits'}</span>
        </button>

        <button
          onClick={() => setActiveSevaTab('export')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeSevaTab === 'export' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>{lang === 'hi' ? 'निर्यात तैयारी स्कोर' : 'Export Readiness'}</span>
        </button>
      </div>

      {/* ========================================================
          3. TAB 1: MACHINERY
          ======================================================== */}
      {activeSevaTab === 'machinery' && (
        <div className="space-y-4">
          {bookedItem && (
            <div className="p-4 rounded-2xl bg-blue-950/20 border border-blue-500/40 flex items-center justify-between text-xs text-emerald-950 font-bold shadow-xs">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-400" />
                {lang === 'hi' ? `बुकिंग पुष्टि! मालिक (${bookedItem.ownerName}) को सूचना भेज दी गई है।` : `Booking Confirmed! Owner (${bookedItem.ownerName}) notified.`}
              </span>
              <button onClick={() => setBookedItem(null)} className="underline text-slate-600 font-semibold">Dismiss</button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MACHINERY_LISTINGS.map((mach) => (
              <div key={mach.id} className="surface-card p-5 flex flex-col justify-between space-y-4 hover:border-blue-500/40 transition">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-extrabold text-sm text-white">{mach.name}</h3>
                    <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">★ {mach.rating}</span>
                  </div>
                  <p className="text-xs text-slate-600">Owner: <strong className="text-slate-200">{mach.ownerName}</strong></p>
                  <p className="text-xs text-slate-500 mt-0.5">{mach.location}</p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="font-mono font-black text-blue-300 text-sm">₹{mach.hourlyRate}</span>
                  <button
                    onClick={() => setBookedItem(mach)}
                    className="px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-extrabold text-xs transition shadow-xs"
                  >
                    {lang === 'hi' ? 'किराये पर बुक करें' : 'Rent Now'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          4. TAB 2: LABOUR
          ======================================================== */}
      {activeSevaTab === 'labour' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {LABOUR_LISTINGS.map((lab) => (
            <div key={lab.id} className="surface-card p-5 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-extrabold text-sm text-white">{lab.specialty}</h3>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">
                    {lab.crewSize} {lang === 'hi' ? 'श्रमिक' : 'Workers'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">Leader: <strong>{lab.leaderName}</strong> • {lab.location}</p>
                <p className="text-xs text-blue-300 font-mono font-black mt-2">Rate: ₹{lab.dailyWagePerWorker} / Person / Day</p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                <a
                  href={`tel:${lab.phone}`}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-300 text-xs font-bold transition"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Squad</span>
                </a>
                <button
                  onClick={() => alert(lang === 'hi' ? `श्रमिक अनुरोध ${lab.leaderName} को भेज दिया गया है। 15 मिनट में कॉल आएगा।` : `Labour request dispatched to ${lab.leaderName}. They will call within 15 minutes.`)}
                  className="px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-extrabold text-xs transition shadow-xs"
                >
                  {lang === 'hi' ? 'दस्ता बुक करें' : 'Confirm Squad'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================
          5. TAB 3: SCHEMES
          ======================================================== */}
      {activeSevaTab === 'schemes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GOVT_SCHEMES.map((sch) => (
            <div key={sch.id} className="surface-elevated p-6 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-extrabold text-sm text-white">{sch.name}</h3>
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase bg-blue-100 text-blue-900">
                    {sch.status}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-blue-950/20 border border-blue-500/30 text-xs font-bold text-emerald-950 mb-2">
                  Benefit: {sch.benefit}
                </div>
                <p className="text-xs text-slate-300 mb-2">
                  <strong>Eligibility:</strong> {sch.eligibility}
                </p>

                <div>
                  <span className="text-[11px] text-slate-500 font-bold block mb-1">Documents:</span>
                  <div className="flex flex-wrap gap-1 text-[10px] text-slate-300 font-semibold">
                    {sch.documents.map((doc, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 border border-slate-800">
                        ✓ {doc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800">
                <a
                  href={sch.officialPortal}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between text-xs text-blue-300 font-extrabold hover:underline"
                >
                  <span>Visit Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================
          6. TAB 4: CARBON CREDITS
          ======================================================== */}
      {activeSevaTab === 'carbon' && (
        <div className="surface-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Leaf className="w-6 h-6 text-blue-300" />
            <div>
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                Agricultural Carbon Credit & Climate Reward Estimator
              </h3>
              <p className="text-xs text-slate-500">Monetize sustainable farming. Voluntary carbon markets reward farmers for reduced methane emissions.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-6 p-5 rounded-2xl bg-slate-900 border border-[#d2e4da] space-y-3.5 text-xs">
              <div>
                <label className="text-slate-200 font-bold block mb-1">Direct Seeded Rice (DSR) Acres:</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={dsrAcres}
                  onChange={(e) => setDsrAcres(Number(e.target.value))}
                  className="w-full bg-[#0d2119] border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasSolarPump}
                    onChange={(e) => setHasSolarPump(e.target.checked)}
                    className="accent-emerald-700 rounded"
                  />
                  <span className="text-slate-200 font-semibold">Solar Irrigation Pump installed (Avoids diesel emissions)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasResidueManagement}
                    onChange={(e) => setHasResidueManagement(e.target.checked)}
                    className="accent-emerald-700 rounded"
                  />
                  <span className="text-slate-200 font-semibold">Zero Crop Residue Burning (In-situ straw mulching with Super Seeder)</span>
                </label>
              </div>
            </div>

            <div className="md:col-span-6 p-6 rounded-2xl surface-elevated flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-300 tracking-wider block mb-1">
                  Estimated Total Carbon Credits Generated
                </span>
                <span className="text-3xl font-black text-blue-400 font-mono block">
                  {totalCarbonCredits} Tonnes CO₂e
                </span>
                <span className="text-[11px] text-slate-600 block mt-1 font-medium">
                  Valued at ₹1,200 / verified carbon credit certificate
                </span>

                <div className="mt-4 p-3.5 rounded-xl bg-blue-950/20 border border-blue-500/40">
                  <span className="text-[10px] text-blue-300 uppercase font-bold block">Estimated Annual Carbon Payout:</span>
                  <span className="text-2xl font-black font-mono text-emerald-950">₹{estimatedCarbonRevenue.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                onClick={() => alert(lang === 'hi' ? 'कार्बन सत्यापन अनुरोध पंजीकृत। सैटेलाइट SAR ऑडिट से DSR पद्धति की पुष्टि होगी।' : 'Carbon credit verification initiated. Satellite SAR audit will cross-verify DSR practice.')}
                className="mt-4 w-full py-2.5 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-extrabold text-xs transition shadow-xs"
              >
                Register for Carbon Verification
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          7. TAB 5: EXPORT READINESS
          ======================================================== */}
      {activeSevaTab === 'export' && (
        <div className="surface-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Award className="w-6 h-6 text-amber-600" />
            <div>
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                Agricultural Produce Export Readiness Scorer
              </h3>
              <p className="text-xs text-slate-500">Diagnostic score evaluated against APEDA, European Union, and Middle East phytosanitary regulations.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-6 p-5 rounded-2xl bg-slate-900 border border-[#d2e4da] space-y-2 text-xs">
              <span className="text-slate-300 font-black block mb-1 uppercase">Compliance Checklist:</span>

              {Object.entries({
                mrlTested: 'Certified Pesticide Residue (MRL) Lab Report Clean',
                moistureStandard: 'Grain Moisture Content Strictly Under 12.0%',
                apedaRegistered: 'Registered with APEDA Farmer Traceability Portal',
                traceabilityBarcode: 'Farm-to-Fork Batch QR Code Packaging Available',
                organicSoil: 'NPOP Accredited 3-Year Organic Soil Certification'
              }).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#0d2119] border border-slate-800 cursor-pointer shadow-xs">
                  <input
                    type="checkbox"
                    checked={exportChecks[key]}
                    onChange={(e) => setExportChecks({ ...exportChecks, [key]: e.target.checked })}
                    className="accent-emerald-700 rounded"
                  />
                  <span className="text-slate-200 font-semibold">{label}</span>
                </label>
              ))}
            </div>

            <div className="md:col-span-6 p-6 rounded-2xl surface-elevated flex flex-col justify-between items-center text-center">
              <div>
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-2">
                  Composite Export Diagnostic Score
                </span>
                <span className="text-5xl font-black text-blue-300 font-mono block">
                  {exportScore} <span className="text-sm font-normal text-slate-400">/ 100</span>
                </span>
                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-black uppercase ${
                  exportScore >= 75 
                    ? 'bg-emerald-100 text-emerald-900 border border-blue-500/40' 
                    : 'bg-amber-100 text-amber-900 border border-amber-300'
                }`}>
                  {exportScore >= 75 ? 'Export Ready (Eligible for APEDA consignments)' : 'Requires MRL/Moisture Clearance'}
                </span>
              </div>

              <p className="text-xs text-slate-600 mt-4 leading-relaxed max-w-sm">
                High export readiness unlocks direct corporate contracts with Gulf and European Union buyers at up to +28% premium over domestic mandi rates.
              </p>
            </div>
          </div>
        </div>
      )}
      <SevaInsights />
    </div>
  );
}
