/**
 * CropShield 360 — Recovery Doctor engine ("Bachao ya Chhodo").
 * Pure, rule-based economics for a damaged crop: should the farmer spend money
 * to recover it, how much will it cost, how many days it takes, and which
 * option leaves the most money in the farmer's pocket.
 * Values are indicative heuristics (ICAR/KVK style practice, MSP-level prices) —
 * the farmer can override price, yield and cost with local numbers.
 */
import { prescribeDawai } from './dawai.js';

const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const r0 = (n) => Math.round(n);

/** Each stage: [en, hi, regrowth ability 0-1, days left to harvest] */
export const RCROPS = {
  wheat: { en: 'Wheat', hi: 'गेहूं', icon: '🌾', yieldQ: 20, price: 2425, sumInsured: 32000, fodder: 6000, fodderUse: { en: 'green fodder / bhusa', hi: 'हरा चारा / भूसा' },
    stages: [['Sowing / Germination', 'बुवाई / अंकुरण', 1, 120], ['Tillering', 'कल्ले निकलना', .9, 95], ['Jointing', 'गांठ बनना', .7, 70], ['Heading / Flowering', 'बाली / फूल', .45, 45], ['Grain filling', 'दाना भरना', .3, 25], ['Harvest-ready', 'कटाई योग्य', .1, 5]] },
  rice: { en: 'Paddy / Rice', hi: 'धान', icon: '🌾', yieldQ: 22, price: 2369, sumInsured: 36000, fodder: 5000, fodderUse: { en: 'straw / fodder', hi: 'पराली / चारा' },
    stages: [['Nursery', 'नर्सरी', 1, 120], ['Transplanting', 'रोपाई', .95, 105], ['Tillering', 'कल्ले निकलना', .85, 80], ['Panicle / Flowering', 'बाली / फूल', .45, 45], ['Grain filling', 'दाना भरना', .3, 25], ['Harvest-ready', 'कटाई योग्य', .1, 5]] },
  maize: { en: 'Maize', hi: 'मक्का', icon: '🌽', yieldQ: 25, price: 2400, sumInsured: 28000, fodder: 9000, fodderUse: { en: 'silage / green fodder', hi: 'साइलेज / हरा चारा' },
    stages: [['Germination', 'अंकुरण', 1, 100], ['Vegetative', 'बढ़वार', .8, 75], ['Tasseling / Silking', 'झंडा / भुट्टा', .4, 50], ['Grain filling', 'दाना भरना', .3, 25], ['Harvest-ready', 'कटाई योग्य', .1, 5]] },
  mustard: { en: 'Mustard', hi: 'सरसों', icon: '🌼', yieldQ: 8, price: 5950, sumInsured: 26000, fodder: 2500, fodderUse: { en: 'green fodder / compost', hi: 'हरा चारा / खाद' },
    stages: [['Germination', 'अंकुरण', 1, 110], ['Rosette / Vegetative', 'बढ़वार', .85, 85], ['Flowering', 'फूल', .5, 55], ['Pod filling', 'फली भरना', .3, 30], ['Harvest-ready', 'कटाई योग्य', .1, 5]] },
  pulses: { en: 'Pulses (Chana / Arhar)', hi: 'दालें (चना / अरहर)', icon: '🫘', yieldQ: 7, price: 5650, sumInsured: 24000, fodder: 3000, fodderUse: { en: 'green manure / fodder', hi: 'हरी खाद / चारा' },
    stages: [['Germination', 'अंकुरण', 1, 110], ['Vegetative', 'बढ़वार', .8, 80], ['Flowering', 'फूल', .45, 50], ['Pod filling', 'फली भरना', .3, 25], ['Harvest-ready', 'कटाई योग्य', .1, 5]] },
  cotton: { en: 'Cotton', hi: 'कपास', icon: '☁️', yieldQ: 9, price: 7710, sumInsured: 40000, fodder: 2000, fodderUse: { en: 'stalks as fuel / compost', hi: 'लकड़ी / खाद' },
    stages: [['Germination', 'अंकुरण', 1, 160], ['Squaring', 'कली बनना', .8, 120], ['Flowering', 'फूल', .55, 90], ['Boll development', 'टिंडे बनना', .35, 50], ['Picking', 'चुनाई', .1, 10]] },
  vegetables: { en: 'Vegetables (Tomato etc.)', hi: 'सब्ज़ियां (टमाटर आदि)', icon: '🍅', yieldQ: 100, price: 1200, sumInsured: 45000, fodder: 1500, fodderUse: { en: 'compost (not for sale)', hi: 'खाद (बिक्री नहीं)' },
    stages: [['Nursery', 'नर्सरी', 1, 100], ['Transplanting', 'रोपाई', .95, 85], ['Vegetative', 'बढ़वार', .8, 65], ['Flowering / Fruiting', 'फूल / फल', .5, 40], ['Harvest', 'तुड़ाई', .3, 20]] }
};

const S = (from, to, en, hi, costKey) => ({ from, to, en, hi, costKey });

/**
 * regain: share of the damaged part that good treatment can bring back (best case)
 * spread: extra loss of the healthy part if the farmer does nothing
 * days: [min,max] days until the crop visibly recovers; delay: harvest delay in days
 * cost: per-acre recovery inputs at moderate damage (₹)
 */
export const CAUSES = {
  flood: { en: 'Flood / Waterlogging', hi: 'बाढ़ / जलभराव', icon: '🌊', regain: .45, spread: .12, days: [10, 16], delay: 7,
    cost: { drainage: 800, fertiliser: 900, spray: 700, labour: 500 },
    steps: [S(0, 2, 'Drain standing water — open field bunds and furrows', 'खड़ा पानी निकालें — मेड़ और नालियां खोलें', 'drainage'),
      S(3, 4, 'Top-dress urea 15 kg + zinc sulphate 5 kg per acre once soil is firm', 'मिट्टी सख्त होते ही प्रति एकड़ 15 किलो यूरिया + 5 किलो जिंक सल्फेट डालें', 'fertiliser'),
      S(5, 7, 'Spray fungicide (e.g. Carbendazim 50WP @ 1 g/L) against root rot', 'जड़ सड़न से बचाव के लिए फफूंदनाशक (जैसे कार्बेन्डाजिम 1 ग्राम/लीटर) छिड़कें', 'spray'),
      S(8, 16, 'Check new white roots and green leaves; remove dead plants', 'नई सफेद जड़ें और हरी पत्तियां देखें; मरे पौधे हटाएं', 'labour')] },
  hail: { en: 'Hailstorm', hi: 'ओलावृष्टि', icon: '🧊', regain: .4, spread: .08, days: [12, 20], delay: 10,
    cost: { fertiliser: 800, spray: 900, labour: 600 },
    steps: [S(0, 1, 'Take dated photos for insurance; do not uproot yet', 'बीमा के लिए तारीख वाली फोटो लें; अभी पौधे न उखाड़ें', 'labour'),
      S(2, 4, 'Spray copper fungicide to stop infection in torn leaves', 'फटी पत्तियों में संक्रमण रोकने के लिए कॉपर फफूंदनाशक छिड़कें', 'spray'),
      S(5, 8, 'Foliar spray NPK 19:19:19 @ 5 g/L to push new growth', 'नई बढ़वार के लिए NPK 19:19:19 (5 ग्राम/लीटर) का पत्तियों पर छिड़काव', 'fertiliser'),
      S(9, 20, 'Count new tillers / shoots — decide final harvest plan', 'नए कल्ले / शाखाएं गिनें — कटाई की अंतिम योजना बनाएं', 'labour')] },
  wind: { en: 'Storm / Lodging (crop fell)', hi: 'आंधी / फसल गिरना', icon: '🌪️', regain: .35, spread: .06, days: [7, 12], delay: 4,
    cost: { labour: 1200, spray: 500, fertiliser: 300 },
    steps: [S(0, 2, 'Lift and tie fallen plants in small bundles; earth up the base', 'गिरे पौधों को उठाकर छोटे गट्ठर बांधें; जड़ पर मिट्टी चढ़ाएं', 'labour'),
      S(2, 3, 'Stop irrigation until plants stand firm', 'पौधे मजबूत खड़े होने तक सिंचाई रोकें', null),
      S(4, 6, 'Spray fungicide on lodged patches to stop grain rot', 'गिरे हिस्सों पर दाना सड़न रोकने हेतु फफूंदनाशक छिड़कें', 'spray'),
      S(7, 12, 'Light potash spray (0:0:50 @ 5 g/L) to strengthen stems', 'तने मजबूत करने हेतु हल्का पोटाश (0:0:50, 5 ग्राम/लीटर) छिड़कें', 'fertiliser')] },
  pest: { en: 'Pest / Insect attack', hi: 'कीट हमला', icon: '🐛', regain: .6, spread: .25, days: [7, 10], delay: 0,
    cost: { spray: 1100, bio: 400, labour: 400 },
    steps: [S(0, 0, 'Identify the insect (use AI Crop Doctor) and count pests per plant', 'कीट पहचानें (AI फसल डॉक्टर से) और प्रति पौधा कीट गिनें', null),
      S(1, 1, 'Spray the recommended insecticide in the evening, wind under 15 km/h', 'शाम को सिफारिश वाली कीटनाशक दवा छिड़कें, हवा 15 km/h से कम हो', 'spray'),
      S(2, 4, 'Install pheromone / yellow sticky traps (4–5 per acre)', 'फेरोमोन / पीले चिपचिपे ट्रैप लगाएं (4–5 प्रति एकड़)', 'bio'),
      S(5, 10, 'Re-check; repeat only if pests cross the threshold', 'दोबारा जांचें; कीट सीमा से ज़्यादा हों तभी दोबारा छिड़कें', 'labour')] },
  disease: { en: 'Disease (fungus / blight / rust)', hi: 'रोग (फफूंद / झुलसा / रतुआ)', icon: '🍂', regain: .55, spread: .3, days: [10, 14], delay: 0,
    cost: { spray: 1300, fertiliser: 400, labour: 400 },
    steps: [S(0, 0, 'Confirm the disease with AI Crop Doctor photo scan', 'AI फसल डॉक्टर फोटो स्कैन से रोग पक्का करें', null),
      S(1, 1, 'Remove and burn badly infected plants / leaves', 'बहुत ज़्यादा संक्रमित पौधे / पत्तियां निकालकर नष्ट करें', 'labour'),
      S(1, 2, 'First fungicide spray as per KVK dose', 'KVK की बताई मात्रा से पहला फफूंदनाशक छिड़काव', 'spray'),
      S(7, 10, 'Second spray if new spots appear; potash for vigour', 'नए धब्बे दिखें तो दूसरा छिड़काव; ताकत के लिए पोटाश', 'fertiliser'),
      S(11, 14, 'Check new leaves are clean — recovery confirmed', 'नई पत्तियां साफ़ हों — रिकवरी पक्की', null)] },
  drought: { en: 'Drought / Dry spell', hi: 'सूखा / पानी की कमी', icon: '☀️', regain: .5, spread: .2, days: [7, 12], delay: 3,
    cost: { irrigation: 1600, fertiliser: 500, mulch: 600 },
    steps: [S(0, 1, 'Give life-saving irrigation (early morning / evening)', 'जीवनरक्षक सिंचाई दें (सुबह जल्दी / शाम)', 'irrigation'),
      S(2, 3, 'Spread straw mulch to hold soil moisture', 'नमी बचाने के लिए पुआल की मल्चिंग करें', 'mulch'),
      S(3, 5, 'Spray 2% urea or potassium nitrate (1%) for stress relief', 'तनाव कम करने हेतु 2% यूरिया या 1% पोटैशियम नाइट्रेट छिड़कें', 'fertiliser'),
      S(6, 12, 'Second irrigation; check leaves are no longer curling', 'दूसरी सिंचाई; पत्तियां मुड़ना बंद हुआ या नहीं देखें', 'irrigation')] },
  heat: { en: 'Heatwave', hi: 'लू / अधिक गर्मी', icon: '🔥', regain: .3, spread: .1, days: [7, 10], delay: 0,
    cost: { irrigation: 900, fertiliser: 500, labour: 300 },
    steps: [S(0, 1, 'Light irrigation in the evening to cool the field', 'खेत ठंडा करने हेतु शाम को हल्की सिंचाई', 'irrigation'),
      S(1, 3, 'Spray potassium nitrate 1% or salicylic acid as advised by KVK', 'KVK की सलाह पर 1% पोटैशियम नाइट्रेट या सैलिसिलिक एसिड छिड़कें', 'fertiliser'),
      S(4, 10, 'Avoid midday field work; monitor grain / flower drop', 'दोपहर में खेत का काम न करें; दाने / फूल गिरना देखें', 'labour')] },
  frost: { en: 'Frost / Cold wave', hi: 'पाला / शीतलहर', icon: '❄️', regain: .35, spread: .08, days: [10, 15], delay: 5,
    cost: { irrigation: 700, spray: 700, labour: 400 },
    steps: [S(0, 0, 'Light irrigation the same evening — wet soil protects from frost', 'उसी शाम हल्की सिंचाई — गीली मिट्टी पाले से बचाती है', 'irrigation'),
      S(1, 2, 'Spray sulphuric acid 0.1% or wettable sulphur as per KVK', 'KVK अनुसार 0.1% सल्फ्यूरिक एसिड या घुलनशील गंधक छिड़कें', 'spray'),
      S(3, 15, 'Cut off burnt tips; watch for new shoots', 'जले सिरे काटें; नई कोंपलें देखें', 'labour')] }
};

export const COST_LABELS = {
  drainage: { en: 'Water drainage labour', hi: 'पानी निकासी मज़दूरी' },
  fertiliser: { en: 'Fertiliser / nutrients', hi: 'खाद / पोषक तत्व' },
  spray: { en: 'Medicine spray', hi: 'दवा छिड़काव' },
  labour: { en: 'Labour', hi: 'मज़दूरी' },
  bio: { en: 'Traps / bio-control', hi: 'ट्रैप / जैविक नियंत्रण' },
  irrigation: { en: 'Irrigation (diesel / power)', hi: 'सिंचाई (डीज़ल / बिजली)' },
  mulch: { en: 'Mulch', hi: 'मल्चिंग' }
};

/** PMFBY-style estimate: payable from 33% loss, proportional to damage. Indicative only. */
export function insuranceEstimate(crop, acres, damagePct) {
  const c = RCROPS[crop];
  const eligible = damagePct >= 33;
  return { eligible, estimate: eligible ? r0(c.sumInsured * acres * (damagePct / 100)) : 0, deadlineHours: 72 };
}

/**
 * Main decision. Returns every option with money in/out, the recommended one,
 * the recovery verdict, cost breakdown, days and a day-by-day plan.
 */
export function assessRecoveryPlan({ crop = 'wheat', cause = 'pest', stageIdx = 1, damagePct = 30, acres = 1, pricePerQ, yieldQPerAcre, costPerAcre } = {}) {
  const c = RCROPS[crop] || RCROPS.wheat;
  const k = CAUSES[cause] || CAUSES.pest;
  const si = Math.max(0, Math.min(stageIdx, c.stages.length - 1));
  const [stageEn, stageHi, regrowth, daysLeft] = c.stages[si];
  const d = clamp(damagePct / 100);
  const A = Math.max(0.1, Number(acres) || 1);
  const price = Number(pricePerQ) > 0 ? Number(pricePerQ) : c.price;
  const yieldQ = Number(yieldQPerAcre) > 0 ? Number(yieldQPerAcre) : c.yieldQ;

  const gross = yieldQ * price * A;            // healthy crop value
  const remaining = gross * (1 - d);           // value still standing
  const severityFactor = d <= 0.3 ? 1 : d <= 0.6 ? 0.75 : 0.4;
  const regain = k.regain * regrowth * severityFactor;

  // recovery cost
  const baseCostPerAcre = Object.values(k.cost).reduce((a, b) => a + b, 0);
  const scale = 0.6 + 0.8 * d;
  const custom = Number(costPerAcre) > 0 ? Number(costPerAcre) : null;
  const perAcre = custom ?? baseCostPerAcre * scale;
  const ratio = perAcre / baseCostPerAcre;
  const costBreakdown = Object.entries(k.cost).map(([key, v]) => ({ key, ...COST_LABELS[key], amount: r0(v * ratio * A) }));
  const recoveryCost = costBreakdown.reduce((a, b) => a + b.amount, 0);

  const noActionValue = remaining * (1 - k.spread);
  const recoveredValue = remaining + gross * d * regain;
  const nearHarvest = si >= c.stages.length - 2;
  const replantWindow = si <= 1;

  const options = [];
  options.push({ id: 'recover', en: 'Recover the crop (treatment plan)', hi: 'फसल बचाओ (इलाज करो)', value: r0(recoveredValue), cost: recoveryCost });
  options.push({ id: 'no-spend', en: nearHarvest ? 'Stop spending — harvest what is left' : 'No extra spending — keep normal care', hi: nearHarvest ? 'और पैसा मत लगाओ — जो बचा है वो काट लो' : 'अतिरिक्त खर्च नहीं — सामान्य देखभाल', value: r0(noActionValue), cost: 0 });
  const fodderValue = c.fodder * A * (0.5 + 0.5 * (1 - d * 0.5));
  options.push({ id: 'let-go', en: `Let go — use as ${c.fodderUse.en}`, hi: `छोड़ दो — ${c.fodderUse.hi} में उपयोग`, value: r0(fodderValue), cost: r0(1000 * A) });
  if (replantWindow && d >= 0.5) {
    options.push({ id: 'replant', en: 'Plough & re-sow a short crop (moong / fodder / veg)', hi: 'जोतकर छोटी फसल दोबारा बोओ (मूंग / चारा / सब्ज़ी)', value: r0(26000 * A), cost: r0(9000 * A) });
  }
  options.forEach(o => { o.net = o.value - o.cost; });

  const best = options.reduce((a, b) => (b.net > a.net ? b : a));
  best.recommended = true;
  const rec = options[0];
  const others = options.slice(1);
  const bestOther = others.reduce((a, b) => (b.net > a.net ? b : a));
  const extraFromRecovery = rec.net - bestOther.net;               // + means recovering earns more
  const roi = recoveryCost > 0 ? (recoveredValue - Math.max(noActionValue, 0)) / recoveryCost : 0;
  const maxWorthCost = Math.max(0, r0(recoveredValue - bestOther.net));  // break-even spend

  let verdict;
  if (best.id === 'recover' && roi >= 2) verdict = 'recover';
  else if (best.id === 'recover') verdict = 'recover-careful';
  else verdict = 'let-go';

  const days = Math.round(k.days[0] + (k.days[1] - k.days[0]) * d);
  const harvestDelay = Math.round(k.delay * (0.5 + d));
  const tooLate = daysLeft < days;
  const steps = [];
  if (d >= 0.2) steps.push({ from: 0, to: 3, en: 'Inform PMFBY insurance (1800-180-1551 / Crop Insurance app) with photos within 72 hours', hi: '72 घंटे के अंदर फोटो के साथ PMFBY बीमा (1800-180-1551 / Crop Insurance ऐप) को सूचना दें', costKey: null });
  k.steps.forEach(s => {
    const to = Math.min(s.to, days);
    steps.push({ ...s, from: Math.min(s.from, to), to, amount: s.costKey ? (costBreakdown.find(b => b.key === s.costKey)?.amount || 0) : 0 });
  });
  steps.sort((a, b) => a.from - b.from);

  const warnings = [];
  if (recoveryCost > remaining * 0.5) warnings.push({ en: 'Recovery cost is more than half of what the crop is still worth.', hi: 'रिकवरी का खर्च बची हुई फसल की कीमत के आधे से ज़्यादा है।' });
  if (tooLate) warnings.push({ en: `Only ~${daysLeft} days are left to harvest but recovery needs ~${days} days.`, hi: `कटाई में सिर्फ ~${daysLeft} दिन बचे हैं, लेकिन रिकवरी में ~${days} दिन लगेंगे।` });
  if (d >= 0.7) warnings.push({ en: 'Damage is above 70% — very little of the crop can come back.', hi: 'नुकसान 70% से ज़्यादा है — फसल का बहुत कम हिस्सा वापस आ सकता है।' });
  if (cause === 'flood') warnings.push({ en: 'Do not feed mouldy, flood-soaked fodder to animals.', hi: 'फफूंद लगा, बाढ़ में भीगा चारा पशुओं को न खिलाएं।' });

  return {
    crop, cause, stageIdx: si, stageEn, stageHi, damagePct: Math.round(d * 100), acres: A, price, yieldQ,
    gross: r0(gross), remaining: r0(remaining), lossSoFar: r0(gross - remaining),
    regainPct: Math.round(regain * 100), recoveredExtra: r0(recoveredValue - remaining),
    recoveryCost, costPerAcre: r0(recoveryCost / A), costBreakdown,
    options, recommended: best.id, verdict, roi: Math.round(roi * 10) / 10,
    extraFromRecovery: r0(extraFromRecovery), maxWorthCost, lossIfRecover: extraFromRecovery < 0 ? r0(-extraFromRecovery) : 0,
    days, harvestDelay, daysLeft, tooLate, steps, warnings,
    dawai: prescribeDawai(cause, A),
    insurance: insuranceEstimate(crop in RCROPS ? crop : 'wheat', A, Math.round(d * 100))
  };
}

/** Map a crop name from the farm ("Wheat (गेहूं)", "Paddy / Rice") to an engine key. */
export function cropKeyFromName(name = '') {
  const n = name.toLowerCase();
  if (/wheat|गेहूं/.test(n)) return 'wheat';
  if (/rice|paddy|धान|basmati/.test(n)) return 'rice';
  if (/maize|corn|मक्का/.test(n)) return 'maize';
  if (/mustard|सरसों/.test(n)) return 'mustard';
  if (/cotton|कपास/.test(n)) return 'cotton';
  if (/gram|chana|arhar|pulse|dal|moong|दाल|चना/.test(n)) return 'pulses';
  if (/tomato|veg|potato|onion|सब्ज़|टमाटर/.test(n)) return 'vegetables';
  return 'wheat';
}
