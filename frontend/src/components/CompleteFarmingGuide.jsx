import React, { useState } from 'react';
import { GuideInsights } from './insights/PageInsights';
import { useLanguage } from '../context/LanguageContext';
import { 
  BookOpen, 
  Sprout, 
  Droplets, 
  Beaker, 
  Calendar, 
  CheckCircle2, 
  Layers, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  TrendingUp, 
  Clock, 
  Compass,
  ChevronRight
} from 'lucide-react';

export const CROP_PROTOCOLS = [
  {
    id: 'crop-wheat',
    nameEn: 'Wheat (गेहूं - HD-3086 / DBW-187 / Sharbati)',
    nameHi: 'गेहूं (एचडी-3086 / डीबीडब्ल्यू-187 / शरबती)',
    season: 'Rabi Season (रबी मौसम: अक्टूबर - अप्रैल)',
    durationDays: '135 - 145 Days',
    targetYield: '22 - 26 Quintals / Acre',
    stages: [
      {
        stageNumber: 1,
        titleEn: 'Land Preparation & Soil Health',
        titleHi: 'खेत की तैयारी एवं मृदा पोषण',
        dayWindow: 'Day -15 to Day -1',
        operationsEn: 'Deep summer ploughing with disc harrow followed by 2 passes of cultivator. Apply 6-8 tonnes well-decomposed FYM (गोबर की खाद) per acre. Laser land leveling is mandatory for 25% water saving and uniform crop stand.',
        operationsHi: 'डिस्क हैरो से गहरी जुताई करें। 6-8 टन सड़ी गोबर की खाद प्रति एकड़ डालें। लेजर लैंड लेवलर से पाटा लगाएं जिससे 25% पानी की बचत और समान अंकुरण हो सके।',
        nutrition: 'Basal Dose: 50 kg DAP + 20 kg MOP (Potash) + 10 kg Zinc Sulphate (21%) per acre broadcast before final harrowing.',
        irrigation: 'Rauni (रौणी सिंचाई): Heavy pre-sowing irrigation to ensure optimal soil moisture for germination.',
        protection: 'Soil application of Chlorpyrifos 20% EC @ 1.5 L/acre with sand if termite/white grub history exists.'
      },
      {
        stageNumber: 2,
        titleEn: 'Seed Selection & Fungicide Dressing',
        titleHi: 'बीज चयन एवं फफूंदनाशक शोधन',
        dayWindow: 'Day -2 to Day 0',
        operationsEn: 'Use certified foundation seed @ 40-45 kg/acre. Seed germination test must exceed 85%. Never sow untreated seed.',
        operationsHi: 'प्रमाणित बीज 40-45 किलो प्रति एकड़ प्रयोग करें। अंकुरण 85% से अधिक होना चाहिए। बिना उपचारित बीज कभी न बोएं।',
        nutrition: 'Bio-fertilizer coating: Treat seed with Azotobacter and PSB culture @ 250g per 10kg seed.',
        irrigation: 'Not applicable at dressing stage.',
        protection: 'Dry dressing with Tebuconazole 2% DS (Raxil) @ 1.5g/kg seed OR Carboxin 37.5% + Thiram 37.5% (Vitavax Power) @ 2.5g/kg seed to prevent loose smut and flag smut.'
      },
      {
        stageNumber: 3,
        titleEn: 'Sowing Technique & Spacing',
        titleHi: 'वैज्ञानिक बुवाई एवं कतार दूरी',
        dayWindow: 'Day 1 to Day 5 (Optimal: 1 Nov - 15 Nov)',
        operationsEn: 'Sow using Zero-Till Seed-cum-Fertilizer Drill or Happy Seeder. Row-to-row spacing: 20-22 cm; depth: 4-5 cm. Sowing too deep delays emergence by 4-6 days.',
        operationsHi: 'जीरो-टिल सीड ड्रिल या हैप्पी सीडर से बुवाई करें। कतार से कतार की दूरी 20-22 सेमी और गहराई 4-5 सेमी रखें।',
        nutrition: 'Fertilizer placed 2-3 cm below seed through drill mechanism.',
        irrigation: 'No irrigation for first 20 days.',
        protection: 'Pre-emergence herbicide: Spray Pendimethalin 30% EC (Stomp) @ 1.0 - 1.25 L in 200 L water within 48 hours of sowing on moist soil.'
      },
      {
        stageNumber: 4,
        titleEn: 'CRI Stage: Crown Root Initiation & 1st Irrigation',
        titleHi: 'सीआरआई अवस्था (ताज जड़ जमाव) एवं पहली सिंचाई',
        dayWindow: 'Day 20 to Day 25',
        operationsEn: 'CRITICAL YIELD STAGE: Secondary crown roots establish. Moisture stress here causes permanent 25% yield decline.',
        operationsHi: 'सबसे महत्वपूर्ण अवस्था: ताज जड़ें निकलती हैं। इस समय नमी की कमी से पैदावार में 25% तक स्थायी नुकसान हो सकता है।',
        nutrition: 'Top dressing: 1st split of Urea @ 45 kg/acre broadcast immediately before or right after irrigation.',
        irrigation: '1st Irrigation: Light irrigation (5-6 cm depth) at 21 days. Do not allow waterlogging.',
        protection: 'Scout field for Phalaris minor (गुल्ली डंडा / मंडूसी) weeds.'
      },
      {
        stageNumber: 5,
        titleEn: 'Tillering Stage & Weed Eradication',
        titleHi: 'कल्ले फूटने की अवस्था एवं खरपतवार उन्मूलन',
        dayWindow: 'Day 30 to Day 45',
        operationsEn: 'Tillering density determines spike count per square meter. Target 400-450 productive tillers/m².',
        operationsHi: 'कल्लें फूटने से प्रति वर्गमीटर बालियों की संख्या तय होती है। 400-450 मजबूत कल्ले प्रति वर्गमीटर का लक्ष्य रखें।',
        nutrition: '2nd split of Urea @ 45 kg/acre along with Sulphur 90% WDG @ 3 kg/acre for protein synthesis.',
        irrigation: '2nd Irrigation at 40-45 days (Tillering stage).',
        protection: 'Post-emergence weed spray: Clodinafop-propargyl 15% WP (Topic) @ 160g/acre for grassy weeds OR Sulfosulfuron 75% + Metsulfuron 5% WG (Total) @ 16g/acre for mixed weed flora.'
      },
      {
        stageNumber: 6,
        titleEn: 'Jointing to Booting Stage & Flag Leaf Health',
        titleHi: 'गांठ बनने से गोभ अवस्था एवं झंडा पत्ती सुरक्षा',
        dayWindow: 'Day 65 to Day 85',
        operationsEn: 'The flag leaf contributes 50-60% of carbohydrates to grain weight. Keep flag leaf 100% disease-free.',
        operationsHi: 'झंडा पत्ती (Flag Leaf) दाने के 50-60% वजन के लिए जिम्मेदार होती है। इसे किसी भी बीमारी से बचाना अत्यंत आवश्यक है।',
        nutrition: 'Foliar spray of 19-19-19 (NPK) @ 1 kg/acre + Chelated Micronutrients @ 250g/acre for earhead elongation.',
        irrigation: '3rd Irrigation at 65-70 days (Jointing) and 4th at 85 days (Booting stage).',
        protection: 'Preventive spray against Yellow Rust (पीला रतुआ): Propiconazole 25% EC (Tilt) @ 200 ml/acre in 200L water.'
      },
      {
        stageNumber: 7,
        titleEn: 'Flowering & Grain Filling (Milking & Dough)',
        titleHi: 'फूल आना एवं दाना भराव (दूधिया व सख्त अवस्था)',
        dayWindow: 'Day 95 to Day 120',
        operationsEn: 'Terminal heat stress risk window. Ensure soil stays cool and moist during grain filling to prevent shriveled kernels.',
        operationsHi: 'पछुआ गर्म हवाओं (Terminal Heat) का जोखिम। मिट्टी में नमी बनाए रखें ताकि दाना सिकुड़ने से बचे।',
        nutrition: 'Foliar spray of Potassium Nitrate 13-0-45 @ 1 kg/acre at milking stage to improve grain boldness and luster.',
        irrigation: '5th Irrigation at Flowering (Day 95) and 6th Light Irrigation at Dough Stage (Day 115). Avoid irrigation during windy days to prevent lodging.',
        protection: 'Aphid (चेपा/माहू) control: Spray Thiamethoxam 25% WG @ 40g/acre if aphid population exceeds 10 per tiller.'
      },
      {
        stageNumber: 8,
        titleEn: 'Physiological Maturity, Harvesting & Storage',
        titleHi: 'फसल परिपक्वता, कटाई एवं वैज्ञानिक भंडारण',
        dayWindow: 'Day 130 to Day 145',
        operationsEn: 'Grains turn golden hard with moisture dropping below 14%. Harvest with combine harvester fitted with Super SMS.',
        operationsHi: 'दाने सुनहरे सख्त हो जाएं और नमी 14% से कम हो। सुपर एसएमएस युक्त कंबाइन हार्वेस्टर से कटाई करें।',
        nutrition: 'No chemical fertilizers applied.',
        irrigation: 'Completely stop irrigation 15 days before anticipated harvest date.',
        protection: 'Dry harvested grain in sun to bring storage moisture strictly below 12% to prevent khapra beetle and fungal storage rot.'
      }
    ]
  },
  {
    id: 'crop-paddy',
    nameEn: 'Paddy / Basmati Rice (धान - Pusa 1121 / 1509 / PB-1)',
    nameHi: 'बासमती धान (पूसा 1121 / 1509 / पीबी-1)',
    season: 'Kharif Season (खरीफ मौसम: जून - नवंबर)',
    durationDays: '120 - 135 Days',
    targetYield: '20 - 24 Quintals / Acre',
    stages: [
      {
        stageNumber: 1,
        titleEn: 'Nursery Raising & Seed Dressing',
        titleHi: 'पौधशाला (नर्सरी) एवं बीजोपचार',
        dayWindow: 'Day -30 to Day -1',
        operationsEn: 'Soak seed in solution of Carbendazim 50% WP (Bavistin) @ 2g/kg seed + Streptocycline @ 1g per 10kg seed for 24h. Sow nursery beds with fine compost.',
        operationsHi: 'बाविस्टिन (2 ग्राम/किग्रा) और स्ट्रेप्टोसाइक्लिन (1 ग्राम/10 किग्रा) के घोल में 24 घंटे बीज भिगोएं।',
        nutrition: 'Apply 10 kg Urea + 15 kg SSP on nursery bed (for 1 acre seedlings).',
        irrigation: 'Keep nursery bed moist continuously with light showers.',
        protection: 'Spray Chlorantraniliprole 0.4% G on nursery 5 days before uprooting to protect from stem borer.'
      },
      {
        stageNumber: 2,
        titleEn: 'Puddling & Transplating',
        titleHi: 'कदवा (पडलिंग) एवं वैज्ञानिक रोपाई',
        dayWindow: 'Day 1 to Day 5',
        operationsEn: 'Transplant 22-25 day old seedlings @ 2-3 seedlings per hill. Row-to-row: 20 cm, plant-to-plant: 15 cm (33 hills/m²).',
        operationsHi: '22-25 दिन पुरानी पौध की रोपाई करें। 2-3 पौधे प्रति थान। कतार से कतार 20 सेमी व पौधे से पौधा 15 सेमी रखें।',
        nutrition: 'Basal Dose: 50 kg DAP + 30 kg MOP + 10 kg Zinc Sulphate (33%) per acre at puddling.',
        irrigation: 'Maintain 2-3 cm standing water for first 10 days to encourage seedling establishment.',
        protection: 'Apply Pretilachlor 50% EC @ 600 ml/acre mixed with sand within 3 days of transplanting.'
      },
      {
        stageNumber: 3,
        titleEn: 'Vegetative Growth & Active Tillering',
        titleHi: 'वानस्पतिक वृद्धि एवं कल्ले निकलना',
        dayWindow: 'Day 15 to Day 40',
        operationsEn: 'Adopt Alternate Wetting and Drying (AWD) irrigation to save 30% water and reduce methane emissions.',
        operationsHi: 'पानी सुखा-सुखाकर लगाएं (AWD विधि) जिससे 30% पानी की बचत और मजबूत जड़ें बनें।',
        nutrition: 'Apply 35 kg Urea at 20 days and 35 kg Urea at 40 days.',
        irrigation: 'Allow water to recede for 2 days before re-irrigating.',
        protection: 'Watch for Leaf Folder and Stem Borer. Spray Cartap Hydrochloride 50% SP @ 400g/acre.'
      },
      {
        stageNumber: 4,
        titleEn: 'Panicle Initiation & Booting',
        titleHi: 'बाली बनना एवं गोभ अवस्था',
        dayWindow: 'Day 60 to Day 80',
        operationsEn: 'Critical reproductive phase. Water stress now causes spikelet sterility.',
        operationsHi: 'बाली निकलने का संवेदनशील समय। खेत में पर्याप्त नमी बनाए रखना अनिवार्य है।',
        nutrition: 'Foliar spray of 00-52-34 (Monopotassium Phosphate) @ 1 kg/acre + Boron 20% @ 200g/acre.',
        irrigation: 'Maintain continuous 3-5 cm water depth during flowering.',
        protection: 'Spray Trifloxystrobin 25% + Tebuconazole 50% WG (Nativo) @ 80g/acre to prevent Sheath Blight and Neck Blast.'
      },
      {
        stageNumber: 5,
        titleEn: 'Harvesting & Safe Moisture Conditioning',
        titleHi: 'कटाई एवं सुरक्षित नमी स्तर',
        dayWindow: 'Day 115 to Day 130',
        operationsEn: 'Harvest when 85% of panicles turn golden yellow. Grains should crack cleanly between teeth.',
        operationsHi: 'जब 85% बालियां सुनहरी पीली हो जाएं तब कटाई करें। नमी 14% से कम रखें।',
        nutrition: 'No nutrients applied.',
        irrigation: 'Drain standing water 10-12 days before harvesting.',
        protection: 'Avoid field burning of stubble; incorporate with Happy Seeder or Rotavator for ₹1,200/acre carbon credits.'
      }
    ]
  }
];

export default function CompleteFarmingGuide() {
  const { lang, t } = useLanguage();
  const [selectedCropId, setSelectedCropId] = useState('crop-wheat');
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const crop = CROP_PROTOCOLS.find(c => c.id === selectedCropId) || CROP_PROTOCOLS[0];
  const activeStage = crop.stages[activeStageIdx] || crop.stages[0];

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. HEADER BANNER
          ======================================================== */}
      <div className="hero-navy-card p-6">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {t.guide.title}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500 text-slate-950 uppercase tracking-wider">
                ICAR Agronomic Standard
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              {t.guide.subtitle}
            </p>
          </div>

          {/* Crop Selector Switcher */}
          <div className="flex items-center gap-2 bg-[#07130e]/90 p-1.5 rounded-xl border border-blue-500/30">
            <span className="text-xs font-bold text-blue-300 pl-2 hidden sm:inline">{t.guide.selectCrop}:</span>
            <select
              value={selectedCropId}
              onChange={(e) => {
                setSelectedCropId(e.target.value);
                setActiveStageIdx(0);
              }}
              className="bg-[#0b2b1f] border border-blue-500/40 rounded-lg px-3 py-1.5 text-xs text-white font-extrabold focus:outline-none focus:border-blue-400 shadow-sm"
            >
              {CROP_PROTOCOLS.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'hi' ? c.nameHi : c.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ========================================================
          2. CROP METADATA KPI TILES
          ======================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-xs">
        <div className="metric-tile">
          <span className="text-slate-500 text-[11px] font-semibold block">Season & Sowing Window:</span>
          <span className="font-extrabold text-white block mt-1 text-xs">{crop.season}</span>
        </div>
        <div className="metric-tile">
          <span className="text-slate-500 text-[11px] font-semibold block">Crop Duration:</span>
          <span className="font-black text-blue-300 font-mono block mt-1 text-sm">{crop.durationDays}</span>
        </div>
        <div className="metric-tile">
          <span className="text-slate-500 text-[11px] font-semibold block">Scientific Target Yield:</span>
          <span className="font-black text-amber-800 font-mono block mt-1 text-sm">{crop.targetYield}</span>
        </div>
        <div className="metric-tile">
          <span className="text-slate-500 text-[11px] font-semibold block">Phased Milestones:</span>
          <span className="font-black text-blue-800 font-mono block mt-1 text-sm">{crop.stages.length} Structured Phases</span>
        </div>
      </div>

      {/* ========================================================
          3. MAIN PROTOCOL GRID: STAGE SELECTOR vs DEEP-DIVE
          ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 4 Cols: Chronological Stage Navigation Timeline */}
        <div className="lg:col-span-4 surface-card p-5 space-y-3">
          <span className="text-xs font-black text-white uppercase tracking-wider block pb-2 border-b border-slate-800">
            {t.guide.stageTimeline}
          </span>

          <div className="space-y-2">
            {crop.stages.map((stg, idx) => (
              <button
                key={stg.stageNumber}
                onClick={() => setActiveStageIdx(idx)}
                className={`w-full p-3 rounded-xl border text-left transition flex items-start gap-3 ${
                  activeStageIdx === idx
                    ? 'bg-gradient-to-r from-[#0f392b] to-[#165641] border-emerald-700 text-white shadow-md'
                    : 'bg-[#0d2119] border-[#d2e4da] text-slate-300 hover:bg-slate-900'
                }`}
              >
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs shrink-0 font-mono ${
                  activeStageIdx === idx ? 'bg-blue-500 text-slate-950' : 'bg-[#eaf3ed] text-blue-300'
                }`}>
                  {stg.stageNumber}
                </span>

                <div className="overflow-hidden">
                  <h4 className="font-extrabold text-xs truncate">
                    {lang === 'hi' ? stg.titleHi : stg.titleEn}
                  </h4>
                  <span className={`text-[10px] block font-mono mt-0.5 ${activeStageIdx === idx ? 'text-blue-300 font-semibold' : 'text-slate-500'}`}>
                    {stg.dayWindow}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right 8 Cols: Comprehensive Phase Protocol Deep-Dive */}
        <div className="lg:col-span-8 space-y-5">
          {/* Active Phase Card Header */}
          <div className="surface-elevated p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-black uppercase text-blue-300 tracking-wider">
                  Phase {activeStage.stageNumber} of {crop.stages.length}
                </span>
                <h3 className="text-xl font-black text-white mt-0.5">
                  {lang === 'hi' ? activeStage.titleHi : activeStage.titleEn}
                </h3>
              </div>

              <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-950 font-mono font-black text-xs border border-blue-500/40">
                {activeStage.dayWindow}
              </span>
            </div>

            {/* Essential Operations */}
            <div>
              <span className="text-xs font-black text-white uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <Sprout className="w-4 h-4 text-blue-400" />
                {t.guide.operations}
              </span>
              <p className="text-xs text-slate-200 leading-relaxed bg-slate-900 p-4 rounded-xl border border-[#d2e4da]">
                {lang === 'hi' ? activeStage.operationsHi : activeStage.operationsEn}
              </p>
            </div>
          </div>

          {/* Scientific Sub-Protocols Grid (Fertilizer, Irrigation, Chemical Sprays) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Nutrition Protocol */}
            <div className="surface-card p-4 space-y-2">
              <div className="flex items-center gap-2 text-blue-300 font-black uppercase text-[11px] pb-2 border-b border-slate-800">
                <Sparkles className="w-4 h-4" />
                <span>{t.guide.nutrition}</span>
              </div>
              <p className="text-slate-300 leading-relaxed text-[11px]">
                {activeStage.nutrition}
              </p>
            </div>

            {/* Water Management Protocol */}
            <div className="surface-card p-4 space-y-2">
              <div className="flex items-center gap-2 text-blue-800 font-black uppercase text-[11px] pb-2 border-b border-slate-800">
                <Droplets className="w-4 h-4" />
                <span>{t.guide.irrigation}</span>
              </div>
              <p className="text-slate-300 leading-relaxed text-[11px]">
                {activeStage.irrigation}
              </p>
            </div>

            {/* Preventive Spray & Pest Defense */}
            <div className="surface-card p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-800 font-black uppercase text-[11px] pb-2 border-b border-slate-800">
                <Beaker className="w-4 h-4" />
                <span>{t.guide.protection}</span>
              </div>
              <p className="text-slate-300 leading-relaxed text-[11px]">
                {activeStage.protection}
              </p>
            </div>
          </div>

          {/* Quick Pagination Actions */}
          <div className="flex items-center justify-between pt-2">
            <button
              disabled={activeStageIdx === 0}
              onClick={() => setActiveStageIdx(prev => Math.max(0, prev - 1))}
              className="px-4 py-2 rounded-xl bg-[#0d2119] border border-slate-700 text-xs font-bold text-slate-300 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition shadow-xs"
            >
              ← Previous Phase
            </button>

            <span className="text-xs text-slate-600 font-mono font-bold">
              Phase {activeStageIdx + 1} / {crop.stages.length}
            </span>

            <button
              disabled={activeStageIdx === crop.stages.length - 1}
              onClick={() => setActiveStageIdx(prev => Math.min(crop.stages.length - 1, prev + 1))}
              className="px-5 py-2 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-xs font-black text-white disabled:opacity-40 disabled:pointer-events-none transition flex items-center gap-1.5 shadow-xs"
            >
              <span>Next Phase</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
      <GuideInsights />
    </div>
  );
}
