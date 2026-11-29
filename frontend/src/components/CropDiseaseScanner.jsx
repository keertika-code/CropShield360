import React, { useEffect, useRef, useState } from 'react';
import { ScanInsights } from './insights/PageInsights';
import { Scan, UploadCloud, Camera, AlertTriangle, ShieldAlert, Sparkles, Leaf, FlaskConical, Sprout, ShieldCheck, History, Loader2, Lock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { diagnoseCropPhoto } from '@/lib/api';
import * as db from '../services/db';

export const DISEASE_DATABASE = [
  {
    id: 'dis-1',
    crop: 'Wheat (गेहूं)',
    nameEn: 'Yellow Rust / Stripe Rust',
    nameHi: 'पीला रतुआ (येलो रस्ट)',
    scientificName: 'Puccinia striiformis f. sp. tritici',
    severity: 'High (गंभीर संक्रमण)',
    confidence: '96.4%',
    spreadRisk: 'Very Fast via Airborne Spores (हवा द्वारा तीव्र प्रसार)',
    symptoms: 'Linear yellow-orange stripes of powdery fungal pustules parallel to leaf veins.',
    symptomsHi: 'पत्तियों की शिराओं के समानांतर पीले-नारंगी रंग की पाउडर जैसी धारियां उभर आती हैं।',
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
    prescription: {
      activeIngredient: 'Propiconazole 25% EC OR Azoxystrobin 18.2% + Difenoconazole 11.4% SC',
      popularBrands: 'Tilt (Syngenta), Amistar Top (Syngenta), Bumper (Adama)',
      dilutionDosage: '200 ml in 150-200 Liters of water per acre',
      schedule: [
        { day: 'Day 1 (Immediate)', task: 'Spray Tilt (Propiconazole 25% EC) @ 1 ml/L thoroughly on upper canopy' },
        { day: 'Day 7', task: 'Inspect new emerging leaves. If yellow pustules persist, repeat spot application' },
        { day: 'Day 15', task: 'Foliar spray of 13-0-45 (Potassium Nitrate) @ 1kg/acre to restore vigor' }
      ]
    },
    safetyProtocol: {
      ppeRequired: [
        'N95 Particulate Mask (Prevents spore and aerosol inhalation)',
        'Nitrile Chemical Resistant Gloves',
        'Polycarbonate Protective Splash Goggles',
        'Rubber Gum Boots & Full Sleeve Cotton Overalls'
      ],
      prohibitions: [
        'DO NOT spray against wind direction to avoid face and eye exposure',
        'DO NOT eat, drink, or smoke while handling chemical concentrate',
        'Strictly avoid washing knapsack sprayer tank in village water ponds or canals'
      ],
      ecoToxicity: 'MODERATELY TOXIC to aquatic fauna. Withholding period: 30 days before harvest. Safe for pollinators if sprayed at dusk.'
    }
  },
  {
    id: 'dis-2',
    crop: 'Paddy / Rice (धान)',
    nameEn: 'Sheath Blight of Rice',
    nameHi: 'धान का शीथ ब्लाइट (पर्णच्छद अंगमारी)',
    scientificName: 'Rhizoctonia solani',
    severity: 'Moderate to High (मध्यम से गंभीर)',
    confidence: '94.2%',
    spreadRisk: 'High in humid flooded conditions with excess nitrogen',
    symptoms: 'Oval or irregular greenish-grey lesions with brown borders on leaf sheaths near waterline.',
    symptomsHi: 'तने व पर्णच्छद पर पानी की सतह के पास अंडाकार स्लेटी-हरे धब्बे जिनके किनारे भूरे होते हैं।',
    imageUrl: 'https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=600&q=80',
    prescription: {
      activeIngredient: 'Hexaconazole 5% SC OR Thifluzamide 24% SC',
      popularBrands: 'Contaf Plus (Tata Rallis), Pulsor (Sumitomo), Nativo (Bayer)',
      dilutionDosage: '300 ml Hexaconazole OR 150 ml Thifluzamide in 200 Liters water per acre',
      schedule: [
        { day: 'Day 1', task: 'Drain excess standing water from furrows and apply Thifluzamide directed at plant base' },
        { day: 'Day 10', task: 'Evaluate sheath healing. If infection climbs to flag leaf, spray Nativo @ 80g/acre' }
      ]
    },
    safetyProtocol: {
      ppeRequired: ['Rubber Gloves', 'Face Shield', 'Waterproof Boots', 'Coverall'],
      prohibitions: [
        'Do not apply additional Urea nitrogen, as nitrogen accelerates fungal mycelium growth',
        'Avoid skin contact with concentrated liquid formulation'
      ],
      ecoToxicity: 'Toxic to fish. Maintain 48-hour quarantine before draining field water into drainage ditches.'
    }
  },
  {
    id: 'dis-3',
    crop: 'Cotton (कपास)',
    nameEn: 'Pink Bollworm Infestation',
    nameHi: 'कपास की गुलाबी सुंडी',
    scientificName: 'Pectinophora gossypiella',
    severity: 'Critical (अत्यंत गंभीर)',
    confidence: '97.1%',
    spreadRisk: 'Internal larval burrowing into bolls causing rosette flowers',
    symptoms: 'Rosette flowers that fail to open, hollowed stained lint, and premature boll drop.',
    symptomsHi: 'गुलाब के आकार के मुड़े हुए फूल, टिंडों में छेद एवं कपास के रेशे का बदरंग होना।',
    imageUrl: 'https://images.unsplash.com/photo-1594489428504-5c0c480a15fd?auto=format&fit=crop&w=600&q=80',
    prescription: {
      activeIngredient: 'Chlorantraniliprole 18.5% SC OR Emamectin Benzoate 5% SG',
      popularBrands: 'Coragen (FMC), Proclaim (Syngenta), Tracer (Corteva)',
      dilutionDosage: '60 ml Coragen OR 100g Proclaim in 200 Liters water per acre',
      schedule: [
        { day: 'Day 1', task: 'Install Pheromone traps @ 5/acre and spray Emamectin Benzoate 5% SG @ 0.5g/L' },
        { day: 'Day 7', task: 'Count moth catches in traps. If >8 moths/trap/night, follow with Chlorantraniliprole' }
      ]
    },
    safetyProtocol: {
      ppeRequired: ['Respirator with organic vapor cartridge', 'Chemical Apron', 'Safety Goggles', 'Nitrile Gloves'],
      prohibitions: [
        'DO NOT graze cattle or livestock in sprayed field for 21 days',
        'Avoid spraying during active morning honeybee foraging hours'
      ],
      ecoToxicity: 'HIGHLY TOXIC to bees during spraying. Apply strictly post 5:00 PM when bees return to hive.'
    }
  },
  {
    id: 'dis-4',
    crop: 'Mustard (सरसों)',
    nameEn: 'White Rust / Blister',
    nameHi: 'सरसों का सफेद रतुआ (सफेद फफोले)',
    scientificName: 'Albugo candida',
    severity: 'Moderate (मध्यम)',
    confidence: '95.8%',
    spreadRisk: 'Prolonged fog and morning dew with temperatures between 12-18°C',
    symptoms: 'White or creamy raised pustules on under-surface of leaves, staghead floral deformity.',
    symptomsHi: 'पत्तियों की निचली सतह पर सफेद उभरे हुए चकत्ते और तने व फूलों का विकृत होना।',
    imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80',
    prescription: {
      activeIngredient: 'Metalaxyl 8% + Mancozeb 64% WP (Ridomil MZ)',
      popularBrands: 'Ridomil Gold (Syngenta), Krilaxyl (UPL), Matco (Indofil)',
      dilutionDosage: '400-500g in 200 Liters water per acre',
      schedule: [
        { day: 'Day 1', task: 'Prophylactic spray of Metalaxyl + Mancozeb @ 2g/L covering both sides of leaves' },
        { day: 'Day 12', task: 'Repeat with Mancozeb 75% WP @ 2.5g/L if fog and wet canopy persist' }
      ]
    },
    safetyProtocol: {
      ppeRequired: ['Dust Mask', 'Gloves', 'Eye Protection Glasses'],
      prohibitions: ['Do not inhale WP wettable powder dust during slurry preparation in bucket'],
      ecoToxicity: 'Low bee toxicity when dry. Toxic to fish in confined farm ponds.'
    }
  }
];

/** Resize a photo in the browser so uploads stay small and fast on rural networks. */
async function toResizedDataUrl(file, max = 1024) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(url); }
}

const sampleToResult = (d, lang) => ({
  isPlant: true, crop: d.crop, isHealthy: false,
  diseaseName: d.nameEn, diseaseNameHindi: d.nameHi, pathogenType: d.scientificName,
  confidence: Math.round(parseFloat(d.confidence)), severity: d.severity.split(' ')[0],
  symptoms: lang === 'hi' ? d.symptomsHi : d.symptoms, cause: d.spreadRisk,
  treatment: `${d.prescription.activeIngredient} — ${d.prescription.dilutionDosage}. ${d.prescription.schedule.map(s => `${s.day}: ${s.task}`).join(' · ')}`,
  organicOption: 'Neem oil 1500 ppm @ 5 ml/L as an early-stage bio spray; remove and destroy infected leaves.',
  prevention: d.safetyProtocol.ecoToxicity,
  sprayWarning: d.safetyProtocol.prohibitions.join(' · '),
  ppe: d.safetyProtocol.ppeRequired, sample: true
});

const sevTone = (s = '') => /critical|high|गंभीर/i.test(s) ? 'cs-tone-red' : /moderate|medium/i.test(s) ? 'cs-tone-amber' : 'cs-tone-green';

function ConfidenceRing({ value }) {
  const r = 34, c = 2 * Math.PI * r, off = c - (Math.max(0, Math.min(100, value)) / 100) * c;
  return (
    <div className="cs-ring">
      <svg viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
        <circle cx="40" cy="40" r={r} className="cs-ring-track" />
        <circle cx="40" cy="40" r={r} className="cs-ring-bar" strokeDasharray={c} strokeDashoffset={off} />
      </svg>
      <div><b>{value}%</b><span>match</span></div>
    </div>
  );
}

export default function CropDiseaseScanner() {
  const { lang } = useLanguage();
  const { isAuthenticated, userId, requireAuth, refreshProfile } = useAuth();
  const { toast, crops } = useApp();
  const diagnose = diagnoseCropPhoto;
  const L = (en, hi) => (lang === 'hi' ? hi : en);

  const [image, setImage] = useState(DISEASE_DATABASE[0].imageUrl);
  const [result, setResult] = useState(() => sampleToResult(DISEASE_DATABASE[0], lang));
  const [activeSample, setActiveSample] = useState(DISEASE_DATABASE[0].id);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [cropHint, setCropHint] = useState('');
  const [history, setHistory] = useState([]);
  const fileRef = useRef(null);
  const camRef = useRef(null);

  useEffect(() => { if (isAuthenticated) db.listDiseaseScans().then(setHistory).catch(() => {}); else setHistory([]); }, [isAuthenticated]);

  const pickSample = (d) => {
    setActiveSample(d.id); setError(''); setImage(d.imageUrl); setScanning(true);
    setTimeout(() => { setResult(sampleToResult(d, lang)); setScanning(false); }, 700);
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError(L('Please choose a photo', 'कृपया फोटो चुनें')); return; }
    setError(''); setActiveSample(null);
    const dataUrl = await toResizedDataUrl(file);
    setImage(dataUrl); setScanning(true); setResult(null);
    const res = await diagnose({ data: { imageDataUrl: dataUrl, cropHint, lang } }).catch(err => ({ ok: false, error: err.message }));
    setScanning(false);
    if (!res.ok) { setError(res.error); return; }
    setResult(res.diagnosis);
    if (!isAuthenticated) { toast(L('Diagnosis ready — sign in to save it to your farm record', 'निदान तैयार — रिकॉर्ड में सेव करने के लिए लॉगिन करें'), 'info'); return; }
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const storagePath = await db.uploadFarmMedia(userId, blob, 'jpg');
      await db.insertDiseaseScan({ ...res.diagnosis, storagePath });
      refreshProfile();
      db.listDiseaseScans().then(setHistory).catch(() => {});
      toast(L('Diagnosis saved to your farm record +25 pts', 'निदान आपके रिकॉर्ड में सेव हुआ +25 अंक'), 'success');
    } catch (err) { console.warn('Scan not saved', err); }
  };

  return (
    <div className="space-y-6">
      <section className="hero-navy-card p-6 sm:p-8 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="cs-eyebrow"><Sparkles className="w-3.5 h-3.5" /> {L('Live AI vision', 'लाइव AI विज़न')}</span>
            <h2 className="text-3xl sm:text-4xl mt-3">{L('AI Crop Doctor', 'AI फसल डॉक्टर')}</h2>
            <p className="mt-2 text-sm opacity-90">{L('Photograph a sick leaf. Get the disease, the exact spray dose per acre, an organic option and safety advice — in seconds, in your language.', 'बीमार पत्ती की फोटो लें। रोग, प्रति एकड़ दवा की सही मात्रा, जैविक उपाय और सुरक्षा सलाह — सेकंडों में, आपकी भाषा में।')}</p>
          </div>
          <div className="cs-hero-steps">
            {[L('Snap', 'फोटो'), L('AI reads', 'AI जांच'), L('Diagnosis', 'रोग'), L('Treatment', 'इलाज')].map((s, i) => (
              <div key={s}><b>{i + 1}</b><span>{s}</span></div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="cs-panel p-4">
            <div className={`cs-scan-view ${scanning ? 'is-scanning' : ''}`}>
              <img src={image} alt={L('Crop photo being diagnosed', 'जांच की जा रही फसल की फोटो')} />
              <div className="cs-scan-grid" />
              {scanning && <div className="cs-scan-laser" />}
              <div className="cs-scan-corners"><i /><i /><i /><i /></div>
              <span className="cs-scan-label">{scanning ? L('AI analysing leaf…', 'AI पत्ती जांच रहा है…') : result?.sample ? L('Sample case', 'नमूना केस') : L('Your photo', 'आपकी फोटो')}</span>
            </div>

            <div className="mt-4 space-y-3">
              <select value={cropHint} onChange={e => setCropHint(e.target.value)} className="cs-select w-full" aria-label="Crop">
                <option value="">{L('Crop (optional — AI can detect)', 'फसल (वैकल्पिक)')}</option>
                {[...new Set([...crops.map(c => c.name), 'Tomato', 'Cotton', 'Potato', 'Sugarcane', 'Maize'])].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => fileRef.current?.click()} disabled={scanning} className="cs-btn-primary"><UploadCloud className="w-4 h-4" /> {L('Upload photo', 'फोटो अपलोड')}</button>
                <button onClick={() => camRef.current?.click()} disabled={scanning} className="cs-btn-ghost"><Camera className="w-4 h-4" /> {L('Use camera', 'कैमरा')}</button>
              </div>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onFile} />
              <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
              {!isAuthenticated && <p className="cs-note"><Lock className="w-3.5 h-3.5" /> {L('Upload any sick-crop photo (even from Google) — live AI works for everyone. Sign in to save scans.', 'कोई भी बीमार फसल की फोटो डालें (Google से भी) — लाइव AI सबके लिए। सेव करने के लिए लॉगिन करें।')}</p>}
            </div>
          </div>

          <div className="cs-panel p-4">
            <h3 className="cs-panel-title"><Leaf className="w-4 h-4" /> {L('Try a field case', 'फील्ड केस आज़माएं')}</h3>
            <div className="mt-3 grid grid-cols-1 gap-2">
              {DISEASE_DATABASE.map(d => (
                <button key={d.id} onClick={() => pickSample(d)} className={`cs-sample ${activeSample === d.id ? 'is-active' : ''}`}>
                  <img src={d.imageUrl} alt="" />
                  <div className="min-w-0 text-left"><b className="truncate block">{lang === 'hi' ? d.nameHi : d.nameEn}</b><span>{d.crop}</span></div>
                  <em>{d.confidence}</em>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {error && <div className="cs-alert cs-tone-red"><AlertTriangle className="w-4 h-4 shrink-0" /> {error}</div>}
          {scanning && !result && (
            <div className="cs-panel p-8 flex flex-col items-center justify-center text-center min-h-[320px]">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <p className="mt-3 font-bold text-slate-900">{L('Reading leaf texture, lesions and colour…', 'पत्ती की बनावट, धब्बे और रंग पढ़ रहे हैं…')}</p>
              <p className="text-xs text-slate-500 mt-1">{L('Usually takes 5–15 seconds', 'आमतौर पर 5–15 सेकंड')}</p>
            </div>
          )}
          {result && (
            <>
              <div className="cs-panel p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <span className="cs-eyebrow-dark">{result.isHealthy ? L('Healthy plant', 'स्वस्थ पौधा') : L('Diagnosis', 'रोग निदान')} · {result.crop}</span>
                    <h3 className="cs-display text-3xl text-slate-900 mt-1">{lang === 'hi' && result.diseaseNameHindi ? result.diseaseNameHindi : result.diseaseName}</h3>
                    {lang !== 'hi' && result.diseaseNameHindi && <p className="text-sm text-slate-500">{result.diseaseNameHindi}</p>}
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className={`cs-chip ${sevTone(result.severity)}`}>{L('Severity', 'गंभीरता')}: {result.severity}</span>
                      <span className="cs-chip cs-chip-green">{result.pathogenType}</span>
                      {result.sample ? <span className="cs-chip cs-chip-gold">{L('Curated case', 'प्रमाणित केस')}</span> : <span className="cs-chip cs-chip-gold"><Sparkles className="w-3 h-3" /> AI Scan</span>}
                    </div>
                  </div>
                  <ConfidenceRing value={result.confidence} />
                </div>
                {result.isPlant === false && <div className="cs-alert cs-tone-amber mt-4"><AlertTriangle className="w-4 h-4" /> {L('This does not look like a crop photo.', 'यह फसल की फोटो नहीं लगती।')}</div>}
                <p className="mt-4 text-sm text-slate-700 leading-relaxed"><b className="text-slate-900">{L('What we see: ', 'लक्षण: ')}</b>{result.symptoms}</p>
                {result.cause && <p className="mt-2 text-sm text-slate-700 leading-relaxed"><b className="text-slate-900">{L('Why it happens: ', 'कारण: ')}</b>{result.cause}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="cs-panel p-5 cs-accent-left">
                  <h4 className="cs-panel-title"><FlaskConical className="w-4 h-4" /> {L('Treatment & dose', 'इलाज और मात्रा')}</h4>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed">{result.treatment}</p>
                </div>
                <div className="cs-panel p-5 cs-accent-left cs-accent-gold">
                  <h4 className="cs-panel-title"><Sprout className="w-4 h-4" /> {L('Organic option', 'जैविक उपाय')}</h4>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed">{result.organicOption}</p>
                </div>
                <div className="cs-panel p-5">
                  <h4 className="cs-panel-title"><ShieldCheck className="w-4 h-4" /> {L('Prevention', 'रोकथाम')}</h4>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed">{result.prevention}</p>
                </div>
                <div className="cs-panel p-5 cs-panel-warn">
                  <h4 className="cs-panel-title"><ShieldAlert className="w-4 h-4" /> {L('Spray safety', 'छिड़काव सुरक्षा')}</h4>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed">{result.sprayWarning}</p>
                  {result.ppe && <ul className="mt-2 text-xs text-slate-600 list-disc pl-4 space-y-0.5">{result.ppe.map(p => <li key={p}>{p}</li>)}</ul>}
                </div>
              </div>
              <p className="text-[11px] text-slate-500">{L('Decision support only — confirm chemical use with your KVK / agriculture officer.', 'केवल सलाह — दवा प्रयोग से पहले KVK / कृषि अधिकारी से पुष्टि करें।')}</p>
            </>
          )}

          {history.length > 0 && (
            <div className="cs-panel p-5">
              <h4 className="cs-panel-title"><History className="w-4 h-4" /> {L('My past scans', 'मेरी पिछली जांच')}</h4>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {history.map(h => (
                  <div key={h.id} className="cs-history">
                    {h.imageUrl ? <img src={h.imageUrl} alt="" /> : <div className="cs-history-ph"><Scan className="w-5 h-5" /></div>}
                    <b className="truncate">{h.disease_name}</b>
                    <span>{h.crop} · {h.confidence}% · {h.when}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <ScanInsights />
    </div>
  );
}
