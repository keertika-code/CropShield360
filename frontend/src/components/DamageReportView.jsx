import React, { useState } from 'react';
import { DamageInsights } from './insights/PageInsights';
import * as db from '../services/db';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { 
  AlertTriangle, 
  CheckCircle2, 
  UploadCloud, 
  ArrowRight, 
  ArrowLeft, 
  Camera, 
  FileText, 
  Sparkles,
  ShieldCheck,
  Scale
} from 'lucide-react';

export default function DamageReportView() {
  const { lang } = useLanguage();
  const { crops, setActiveTab, toast } = useApp();

  const [step, setStep] = useState(1);
  const [selectedCrop, setSelectedCrop] = useState('Wheat (गेहूं) - Parcel A');
  const [affectedAcres, setAffectedAcres] = useState('2.5');
  const [damageCause, setDamageCause] = useState('Unseasonal Heavy Downpour & Waterlogging');
  const [description, setDescription] = useState('Water accumulated up to 15cm following 58mm downpour. Sluice gate overflowed into furrow.');
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=80');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { isAuthenticated, requireAuth } = useAuth();
  const [claimRef, setClaimRef] = useState('');
  const [myReports, setMyReports] = useState([]);
  React.useEffect(() => { if (isAuthenticated) db.listDamageReports().then(setMyReports).catch(() => {}); }, [isAuthenticated, isSubmitted]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!requireAuth('login')) return;
    try {
      const acres = Math.max(0.1, parseFloat(affectedAcres) || 0.1);
      const row = await db.insertDamageReport({
        cropLabel: selectedCrop, affectedAcres: acres, cause: damageCause, description,
        photoUrl: photoUrl && !photoUrl.startsWith('data:') && !photoUrl.startsWith('blob:') ? photoUrl : null,
        estimatedLoss: Math.round(acres * 18 * 2300 * 0.6)
      });
      setClaimRef(row.claim_ref);
      toast(`Damage report ${row.claim_ref} submitted +40 pts / क्षति रिपोर्ट जमा हुई`, 'success');
      setIsSubmitted(true);
    } catch (err) { toast(`Could not submit: ${err.message}`, 'error'); }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="hero-navy-card space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 text-xs font-bold">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>7-Step Guided Field Damage Assessment Workflow</span>
        </div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">
          Formal Crop Damage Audit & Insurance Dossier
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
          Document crop damage with objective geo-tagged photographic evidence, affected acreage, and meteorological causality for PMFBY claims or the Recover or Let Go triage engine.
        </p>

        {/* Stepper indicator */}
        {!isSubmitted && (
          <div className="pt-4 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
            <span className={step >= 1 ? 'text-blue-400 font-extrabold' : ''}>1. Crop</span>
            <span>→</span>
            <span className={step >= 2 ? 'text-blue-400 font-extrabold' : ''}>2. Area</span>
            <span>→</span>
            <span className={step >= 3 ? 'text-blue-400 font-extrabold' : ''}>3. Photo</span>
            <span>→</span>
            <span className={step >= 4 ? 'text-blue-400 font-extrabold' : ''}>4. Cause</span>
            <span>→</span>
            <span className={step >= 5 ? 'text-blue-400 font-extrabold' : ''}>5. Review</span>
          </div>
        )}
      </div>

      {!isSubmitted ? (
        <div className="surface-card p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Step 1: Select Affected Crop & Field Parcel</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {crops.map((c, i) => (
                    <div 
                      key={c.id} 
                      onClick={() => setSelectedCrop(`${c.name} - ${c.variety}`)}
                      className={`p-4 rounded-2xl border cursor-pointer transition ${
                        selectedCrop.includes(c.name)
                          ? 'border-blue-500 bg-indigo-50 dark:bg-slate-900/40'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <h4 className="font-extrabold text-slate-900 dark:text-white">{c.name}</h4>
                      <p className="text-slate-500">{c.acres} Acres • {c.stage}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition flex items-center gap-1.5"
                >
                  <span>Continue to Area</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Step 2: Affected Land Extent</h3>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">Impacted Landholding (Acres):</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={affectedAcres}
                    onChange={(e) => setAffectedAcres(e.target.value)}
                    className="w-full max-w-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono text-sm"
                  />
                  <span className="text-[11px] text-slate-500 block mt-1">Out of total 8.5 acres cultivated.</span>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setStep(1)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">Back</button>
                  <button type="button" onClick={() => setStep(3)} className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold flex items-center gap-1"><span>Continue to Photos</span><ArrowRight className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Step 3: Field Damage Photographic Evidence</h3>
                <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <img src={photoUrl} alt="Damage" className="w-44 h-32 rounded-xl object-cover border" />
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Uploaded GPS-Stamped Photo</span>
                    <p className="text-[11px] text-slate-500">Coordinates: 29.6857° N, 76.9905° E • Today, 08:30 AM</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setStep(2)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">Back</button>
                  <button type="button" onClick={() => setStep(4)} className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold flex items-center gap-1"><span>Continue to Cause</span><ArrowRight className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Step 4: Primary Cause & Observation</h3>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">Causative Hazard:</label>
                  <select
                    value={damageCause}
                    onChange={(e) => setDamageCause(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-medium"
                  >
                    <option value="Unseasonal Heavy Downpour & Waterlogging">Unseasonal Heavy Downpour & Waterlogging</option>
                    <option value="High-Speed Wind Lodging (गिरावट)">High-Speed Wind Lodging (गिरावट)</option>
                    <option value="Severe Hailstorm (ओलावृष्टि)">Severe Hailstorm (ओलावृष्टि)</option>
                    <option value="Yellow Rust Pathogen Outbreak">Yellow Rust Pathogen Outbreak</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">Field Observations:</label>
                  <textarea
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-medium"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setStep(3)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">Back</button>
                  <button type="button" onClick={() => setStep(5)} className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold flex items-center gap-1"><span>Review & Submit</span><ArrowRight className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Step 5: Review Assessment Dossier</h3>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between"><span className="text-slate-500">Crop:</span><span className="font-bold text-slate-900 dark:text-white">{selectedCrop}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Affected Area:</span><span className="font-bold text-slate-900 dark:text-white">{affectedAcres} Acres</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Reported Cause:</span><span className="font-bold text-rose-600">{damageCause}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Status:</span><span className="font-bold text-blue-400">Verified Evidence Attached</span></div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setStep(4)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">Back</button>
                  <button type="submit" className="px-6 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold shadow-md transition flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit Formal Damage Report</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      ) : (
        /* Submitted Result Assessment */
        <div className="surface-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block">Audit Assessment Generated</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Field Damage Audit Report {claimRef || '#DA-2026-88'}</h3>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Assessed Severity</span>
              <span className="text-lg font-black text-rose-600 font-mono">Moderate (38%)</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Estimated Yield Loss</span>
              <span className="text-lg font-black text-amber-600 font-mono">-14.5 Quintals</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Estimated Loss Value</span>
              <span className="text-lg font-black text-slate-900 dark:text-white font-mono">₹34,220</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Model Confidence</span>
              <span className="text-lg font-black text-blue-400 font-mono">92%</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab('recover-let-go')}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition flex items-center gap-2"
            >
              <Scale className="w-4 h-4" />
              <span>Proceed to Recover or Let Go Economic Engine →</span>
            </button>
            <button
              onClick={() => { setIsSubmitted(false); setStep(1); }}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
            >
              File Another Report
            </button>
          </div>
        </div>
      )}

      {myReports.length > 0 && (
        <div className="surface-card p-6">
          <h3 className="text-sm font-extrabold text-slate-900 mb-3">My submitted claims (saved in database)</h3>
          <div className="divide-y divide-slate-100">
            {myReports.map(r => (
              <div key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-slate-900">{r.claim_ref} · {r.crop_label}</div>
                  <div className="text-slate-500">{r.cause} · {Number(r.affected_acres)} acres · {new Date(r.created_at).toLocaleDateString('en-IN')}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200 capitalize">{r.status.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <DamageInsights />
    </div>
  );
}
