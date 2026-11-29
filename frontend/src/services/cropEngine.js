/**
 * CropShield 360 decision-support engine (transparent, rule-based).
 * NOT a trained / validated ML model: thresholds are indicative agronomy heuristics
 * and must be confirmed with the local KVK / agriculture officer.
 */
const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));

export const HAZARDS = {
  flood:   { en: 'Flood / Waterlogging', hi: 'बाढ़ / जलभराव' },
  wind:    { en: 'Strong Wind / Lodging', hi: 'तेज़ हवा / फसल गिरना' },
  heat:    { en: 'Heat Stress', hi: 'गर्मी का तनाव' },
  drought: { en: 'Drought / Moisture Stress', hi: 'सूखा / नमी की कमी' }
};

// stage sensitivities: [flood, wind, heat, drought] (0 = tolerant, 1 = highly sensitive)
export const CROPS = {
  rice: { en: 'Rice', hi: 'धान', icon: '🌾', valuePerAcre: 55000, altValue: 6000, altUse: 'straw / fodder & compost',
    stages: [['Nursery', [.5,.3,.3,.4]], ['Transplanting', [.7,.3,.3,.6]], ['Tillering', [.5,.4,.4,.6]], ['Panicle / Flowering', [.6,.7,.9,.8]], ['Grain filling', [.6,.7,.6,.6]], ['Harvest-ready', [.8,.8,.3,.1]]] },
  wheat: { en: 'Wheat', hi: 'गेहूं', icon: '🌿', valuePerAcre: 50000, altValue: 6000, altUse: 'green fodder / bhusa',
    stages: [['Sowing / Germination', [.7,.2,.3,.5]], ['Tillering', [.6,.3,.3,.6]], ['Jointing', [.5,.5,.4,.6]], ['Heading / Flowering', [.6,.8,.9,.7]], ['Grain filling', [.5,.8,.9,.7]], ['Harvest-ready', [.9,.8,.4,.1]]] },
  maize: { en: 'Maize', hi: 'मक्का', icon: '🌽', valuePerAcre: 42000, altValue: 7000, altUse: 'silage / green fodder',
    stages: [['Germination', [.9,.2,.3,.6]], ['Vegetative', [.8,.5,.5,.6]], ['Tasseling / Silking', [.7,.8,.9,.9]], ['Grain filling', [.6,.6,.7,.7]], ['Harvest-ready', [.7,.6,.3,.1]]] },
  pulses: { en: 'Pulses', hi: 'दालें', icon: '🫘', valuePerAcre: 38000, altValue: 4000, altUse: 'green manure / fodder',
    stages: [['Germination', [.9,.2,.3,.5]], ['Vegetative', [.8,.3,.4,.5]], ['Flowering', [.9,.5,.9,.8]], ['Pod filling', [.8,.5,.7,.7]], ['Harvest-ready', [.9,.5,.3,.1]]] },
  cotton: { en: 'Cotton', hi: 'कपास', icon: '☁️', valuePerAcre: 70000, altValue: 3000, altUse: 'stalks as fuel / compost',
    stages: [['Germination', [.8,.2,.3,.5]], ['Squaring', [.7,.4,.5,.6]], ['Flowering', [.8,.6,.8,.8]], ['Boll development', [.8,.6,.7,.8]], ['Picking', [.9,.5,.4,.1]]] },
  vegetables: { en: 'Vegetables', hi: 'सब्ज़ियां', icon: '🍅', valuePerAcre: 90000, altValue: 2500, altUse: 'compost (not for sale)',
    stages: [['Nursery', [.8,.4,.5,.7]], ['Transplanting', [.8,.4,.6,.8]], ['Vegetative', [.7,.5,.6,.8]], ['Flowering / Fruiting', [.8,.6,.9,.9]], ['Harvest', [.8,.5,.6,.5]]] }
};

export const PRESETS = {
  live:    { en: 'Live weather', hi: 'लाइव मौसम' },
  flood:   { en: 'Heavy rain scenario', hi: 'भारी बारिश', rain: 85, wind: 28, temp: 26, humidity: 92 },
  storm:   { en: 'Storm scenario', hi: 'आंधी-तूफान', rain: 30, wind: 52, temp: 27, humidity: 80 },
  heat:    { en: 'Heatwave scenario', hi: 'लू / हीटवेव', rain: 0, wind: 14, temp: 44, humidity: 22 },
  drought: { en: 'Dry spell scenario', hi: 'सूखा काल', rain: 1, wind: 10, temp: 37, humidity: 28 }
};

export function assessRisk({ crop, stageIdx, weather, field }) {
  const c = CROPS[crop];
  const [stageName, sens] = c.stages[Math.min(stageIdx, c.stages.length - 1)];
  const { rain = 0, wind = 0, temp = 25, humidity = 60 } = weather;
  const drainage = field.drainage === 'poor' ? 1.25 : field.drainage === 'good' ? 0.85 : 1;
  const soilWet = field.soil === 'wet' ? 1.2 : field.soil === 'dry' ? 0.85 : 1;
  const raw = {
    flood: clamp(rain / 80) * drainage * soilWet,
    wind: clamp(wind / 45),
    heat: clamp((temp - 32) / 12),
    drought: clamp(((temp - 28) / 14) * 0.5 + (rain < 5 ? 0.35 : 0.1) + (field.soil === 'dry' ? 0.35 : field.soil === 'normal' ? 0.1 : 0) + (humidity < 35 ? 0.1 : 0)) * (field.irrigation === 'yes' ? 0.55 : 1)
  };
  const keys = ['flood', 'wind', 'heat', 'drought'];
  const scores = {};
  keys.forEach((k, i) => { scores[k] = Math.round(clamp(raw[k] * sens[i]) * 100); });
  const sorted = keys.map(k => scores[k]).sort((a, b) => b - a);
  const overall = Math.round(sorted[0] * 0.7 + ((sorted[1] + sorted[2]) / 2) * 0.3);
  const level = overall >= 75 ? 'SEVERE' : overall >= 50 ? 'HIGH' : overall >= 25 ? 'MODERATE' : 'LOW';

  const reasons = [];
  const why = {
    flood: `${Math.round(rain)} mm rain expected${field.drainage === 'poor' ? ' with poor field drainage' : ''}${field.soil === 'wet' ? ' on already wet soil' : ''}`,
    wind: `wind at ${Math.round(wind)} km/h`,
    heat: `temperature around ${Math.round(temp)}°C`,
    drought: `little rain (${Math.round(rain)} mm), ${Math.round(temp)}°C${field.soil === 'dry' ? ', dry soil' : ''}${field.irrigation === 'no' ? ' and no irrigation available' : ''}`
  };
  keys.filter(k => scores[k] >= 20).sort((a, b) => scores[b] - scores[a]).forEach(k => {
    const s = sens[keys.indexOf(k)];
    reasons.push(`${HAZARDS[k].en}: ${why[k]}. ${c.en} at "${stageName}" stage is ${s >= .75 ? 'highly' : s >= .5 ? 'moderately' : 'slightly'} sensitive (${Math.round(s * 100)}%).`);
  });
  if (!reasons.length) reasons.push('No significant crop-specific hazard in the next 36 hours for this stage. Continue routine monitoring.');
  return { overall, level, scores, reasons, stageName, sensitivities: sens };
}

const ACTIONS = {
  flood: [
    { t: 'Clear and deepen drainage channels so excess water can leave the field', why: 'Standing water for more than 24–48 h causes root oxygen stress.', cost: 150, feas: 'Easy', urg: 'Immediate', need: 'Which side of the field can water drain to?' },
    { t: 'Postpone fertiliser and pesticide application until the rain passes', why: 'Rain washes inputs away and wastes money.', cost: 0, feas: 'Easy', urg: 'Immediate', need: 'Any spray already scheduled?' },
    { t: 'Prepare a fungicide / disease-scouting plan for 2–3 days after rain', why: 'Humidity after rain raises fungal and bacterial disease pressure.', cost: 500, feas: 'Moderate', urg: 'Within 3 days', need: 'Local recommended product and dose (ask KVK)' },
    { t: 'Harvest mature produce early if possible and keep it on raised, covered storage', why: 'Wet harvest-ready crops lose grade and can sprout or rot.', cost: 400, feas: 'Moderate', urg: 'Within 24h', need: 'Labour and transport availability', only: (i, n) => i >= n - 1 }
  ],
  wind: [
    { t: 'Stake or earth-up tall plants to reduce lodging', why: 'Tall crops snap or fall in gusty wind.', cost: 600, feas: 'Moderate', urg: 'Within 24h', need: 'Stakes / labour available?', crops: ['maize', 'cotton', 'vegetables'] },
    { t: 'Hold irrigation before the wind event', why: 'Wet soil plus wind increases lodging in cereals.', cost: 0, feas: 'Easy', urg: 'Immediate', need: 'Next irrigation date', crops: ['rice', 'wheat', 'pulses'] },
    { t: 'Avoid spraying when wind is above 15 km/h', why: 'Spray drift wastes product and can harm neighbouring fields.', cost: 0, feas: 'Easy', urg: 'Immediate', need: '—' }
  ],
  heat: [
    { t: 'Give light irrigation in early morning or evening', why: 'Keeps canopy cooler and protects flowering/grain set.', cost: 400, feas: 'Easy', urg: 'Within 24h', need: 'Water source and pump availability' },
    { t: 'Mulch the soil (or use shade net for vegetables)', why: 'Reduces soil temperature and water loss.', cost: 1200, feas: 'Moderate', urg: 'Within 3 days', need: 'Straw / mulch or net availability' },
    { t: 'Avoid midday spraying, transplanting and heavy field work', why: 'Hot hours increase crop and worker stress.', cost: 0, feas: 'Easy', urg: 'Immediate', need: '—' }
  ],
  drought: [
    { t: 'Schedule irrigation for this critical stage', why: 'Moisture stress at sensitive stages cuts yield most.', cost: 800, feas: 'Moderate', urg: 'Within 24h', need: 'Canal / tube-well turn, diesel or power supply' },
    { t: 'Apply mulch to hold soil moisture', why: 'Cuts evaporation loss.', cost: 1000, feas: 'Moderate', urg: 'Within 3 days', need: 'Mulch material' },
    { t: 'Ask the KVK about an anti-stress foliar spray and dose', why: 'Some foliar nutrients help crops tolerate stress, but dose depends on crop and stage.', cost: 350, feas: 'Needs expert help', urg: 'Within 3 days', need: 'KVK / agri officer contact' }
  ]
};
const URG = { 'Immediate': 3, 'Within 24h': 2, 'Within 3 days': 1 };

export function planActions(assessment, crop, acres) {
  const c = CROPS[crop];
  const stageIdx = c.stages.findIndex(s => s[0] === assessment.stageName);
  const list = [];
  Object.keys(ACTIONS).forEach(h => {
    const hs = assessment.scores[h];
    if (hs < 20) return;
    ACTIONS[h].forEach(a => {
      if (a.crops && !a.crops.includes(crop)) return;
      if (a.only && !a.only(stageIdx, c.stages.length)) return;
      list.push({ ...a, hazard: h, priority: hs * URG[a.urg] + (a.cost === 0 ? 5 : 0), estCost: Math.round(a.cost * acres) });
    });
  });
  if (assessment.overall >= 50) {
    list.push({ t: 'Confirm crop-insurance (PMFBY) enrolment and take dated, geo-tagged photos of the field now', why: 'Good evidence speeds up any later claim.', cost: 0, feas: 'Easy', urg: 'Within 3 days', need: 'Policy / enrolment details', hazard: 'general', priority: assessment.overall * 1.5, estCost: 0 });
  }
  if (assessment.level === 'SEVERE') {
    list.push({ t: 'Contact your KVK / agriculture officer today for local advice', why: 'Severe risk needs local expert confirmation before major decisions.', cost: 0, feas: 'Needs expert help', urg: 'Immediate', need: 'KVK helpline', hazard: 'general', priority: 999, estCost: 0 });
  }
  return list.sort((a, b) => b.priority - a.priority).slice(0, 8);
}

const RECOVERY_COST = { flood: 2500, wind: 1500, heat: 1800, drought: 2200 };

export function assessRecovery({ crop, stageIdx, damagePct, acres, cause }) {
  const c = CROPS[crop];
  const d = clamp(damagePct / 100);
  const gross = c.valuePerAcre * acres;
  const remaining = gross * (1 - d);
  const options = [];
  const recRate = d <= 0.5 ? 0.35 : 0.15;
  options.push({ id: 'recover', name: 'Recover in place (care + treatment)', value: Math.round(remaining + gross * d * recRate), cost: Math.round(RECOVERY_COST[cause] * acres * (0.5 + d)), viable: d <= 0.6,
    note: d <= 0.6 ? 'Worth considering when damage is moderate and the season still allows regrowth.' : 'Damage is high — recovery is unlikely to pay back.' });
  options.push({ id: 'early', name: 'Harvest / pick what is salvageable and sell at lower grade', value: Math.round(remaining * 0.75), cost: Math.round(remaining * 0.08), viable: stageIdx >= c.stages.length - 2 || d >= 0.5,
    note: 'Best when the crop is near maturity or heavily damaged. Expect a lower grade price.' });
  options.push({ id: 'alt', name: `Alternate use — ${c.altUse}`, value: Math.round(c.altValue * acres), cost: Math.round(1500 * acres), viable: d >= 0.4,
    note: 'Limits the loss when the main produce cannot be sold. Safety checks below apply.' });
  if (stageIdx <= 1 && d >= 0.5) {
    options.push({ id: 'replant', name: 'Re-sow a short-duration crop', value: Math.round(c.valuePerAcre * 0.6 * acres), cost: Math.round(8000 * acres), viable: true,
      note: 'Only if the sowing window is still open — confirm with your KVK.' });
  }
  options.forEach(o => { o.net = o.value - o.cost; });
  const viable = options.filter(o => o.viable);
  const best = viable.length ? viable.reduce((a, b) => (b.net > a.net ? b : a)) : null;
  if (best) best.recommended = true;

  const safety = [
    'Do not feed mouldy, rotten or fungus-affected grain, silage or fodder to animals — it can carry toxins. Get it checked first.',
    'Respect pesticide waiting periods before harvesting, selling or feeding any treated crop.'
  ];
  if (cause === 'flood') safety.push('Vegetables or produce touched by flood water may be contaminated — wash, inspect and check before selling or eating.');
  if (cause === 'heat' || cause === 'drought') safety.push('Do not graze or feed severely wilted fodder without checking — some stressed plants build up harmful compounds.');
  const referrals = ['These are estimates, not guarantees. Confirm with your KVK or agriculture officer before spending money.'];
  if (d >= 0.3) referrals.unshift('Take dated, geo-tagged photos and inform your insurer (PMFBY) and agriculture officer within 72 hours.');
  if (d >= 0.5) referrals.unshift('Damage is above 50% — request an expert field assessment before choosing a recovery route.');
  return { gross: Math.round(gross), options, safety, referrals };
}
