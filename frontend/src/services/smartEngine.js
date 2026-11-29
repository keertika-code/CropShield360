/**
 * Rule engines for CropShield smart features. Pure functions — no network.
 * All outputs are RISK FORECASTS / ESTIMATES, never confirmed diagnoses or label doses.
 */
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

// ---------------- Sentinel: crop × stage × weather → threat risk ----------------
export const STAGES = ['Sowing / Germination', 'Vegetative', 'Flowering', 'Grain / Fruit fill', 'Maturity'];

// Verified-style knowledge base (ICAR / state agri-university advisories, simplified)
export const THREAT_LIBRARY = {
  Wheat: [
    { name: 'Yellow Rust', type: 'Fungal', temp: [10, 20], hum: 80, rainBoost: true, stages: [1, 2], inspect: 'Inspect lower & middle leaves for yellow stripe pustules (powder rubs off on fingers).' },
    { name: 'Karnal Bunt', type: 'Fungal', temp: [18, 24], hum: 70, rainBoost: true, stages: [2], inspect: 'At earing, watch for cloudy humid days; check grains post-harvest for fishy smell.' },
    { name: 'Aphid', type: 'Pest', temp: [15, 28], hum: 50, rainBoost: false, stages: [1, 2, 3], inspect: 'Check flag leaf & ear for green aphid colonies; count per tiller.' },
    { name: 'Terminal Heat Stress', type: 'Abiotic', temp: [32, 50], hum: 0, rainBoost: false, stages: [3], inspect: 'Light irrigation in evening; check for shrivelled grains.' }
  ],
  Rice: [
    { name: 'Blast', type: 'Fungal', temp: [20, 30], hum: 85, rainBoost: true, stages: [1, 2], inspect: 'Look for spindle-shaped grey-centre spots on leaves and neck rot.' },
    { name: 'Bacterial Leaf Blight', type: 'Bacterial', temp: [25, 34], hum: 80, rainBoost: true, stages: [1, 2], inspect: 'Check leaf tips for yellow wavy margins drying downward.' },
    { name: 'Brown Plant Hopper', type: 'Pest', temp: [25, 32], hum: 80, rainBoost: false, stages: [1, 2, 3], inspect: 'Tap plant base over water — count hoppers; look for hopper-burn circles.' },
    { name: 'Stem Borer', type: 'Pest', temp: [22, 32], hum: 60, rainBoost: false, stages: [1, 2], inspect: 'Look for dead hearts / white ears; pull to check larva.' }
  ],
  Mustard: [
    { name: 'White Rust', type: 'Fungal', temp: [10, 20], hum: 80, rainBoost: true, stages: [1, 2], inspect: 'Check leaf underside for white raised blisters.' },
    { name: 'Alternaria Blight', type: 'Fungal', temp: [12, 25], hum: 75, rainBoost: true, stages: [1, 2, 3], inspect: 'Look for concentric brown rings on lower leaves & pods.' },
    { name: 'Mustard Aphid', type: 'Pest', temp: [10, 25], hum: 60, rainBoost: false, stages: [1, 2], inspect: 'Count aphids on top 10 cm of central shoot.' }
  ],
  Cotton: [
    { name: 'Pink Bollworm', type: 'Pest', temp: [25, 35], hum: 60, rainBoost: false, stages: [2, 3], inspect: 'Open 20 green bolls; look for rosette flowers & larvae.' },
    { name: 'Whitefly / Leaf Curl', type: 'Pest', temp: [27, 38], hum: 50, rainBoost: false, stages: [1, 2], inspect: 'Check leaf underside on top canopy; look for upward curling.' },
    { name: 'Boll Rot', type: 'Fungal', temp: [24, 32], hum: 85, rainBoost: true, stages: [3], inspect: 'Check lower bolls for dark rotting after continuous rain.' }
  ],
  Tomato: [
    { name: 'Late Blight', type: 'Fungal', temp: [10, 24], hum: 85, rainBoost: true, stages: [1, 2, 3], inspect: 'Look for water-soaked dark patches with white mould on leaf underside.' },
    { name: 'Early Blight', type: 'Fungal', temp: [24, 30], hum: 70, rainBoost: true, stages: [1, 2, 3], inspect: 'Check older leaves for target-board brown spots.' },
    { name: 'Fruit Borer', type: 'Pest', temp: [22, 32], hum: 50, rainBoost: false, stages: [2, 3], inspect: 'Check fruits for round bore holes.' }
  ],
  Potato: [
    { name: 'Late Blight', type: 'Fungal', temp: [10, 22], hum: 85, rainBoost: true, stages: [1, 2, 3], inspect: 'Inspect lower leaves after foggy days for dark lesions.' },
    { name: 'Aphid (virus vector)', type: 'Pest', temp: [15, 28], hum: 50, rainBoost: false, stages: [1, 2], inspect: 'Count aphids on 100 compound leaves.' }
  ]
};
export const CROPS = Object.keys(THREAT_LIBRARY);

export function assessThreats({ crop, stageIdx, temp, humidity, rain36 }) {
  const lib = THREAT_LIBRARY[crop] || [];
  return lib.map((t) => {
    const [lo, hi] = t.temp;
    const mid = (lo + hi) / 2, half = (hi - lo) / 2 || 1;
    const tempFit = clamp(1 - Math.abs(temp - mid) / (half * 1.8), 0, 1);
    const humFit = t.hum ? clamp((humidity - (t.hum - 25)) / 25, 0, 1) : 1;
    const rainFit = t.rainBoost ? clamp(rain36 / 20, 0, 1) : 0.5;
    const stageFit = t.stages.includes(stageIdx) ? 1 : 0.35;
    const score = Math.round(clamp((tempFit * 40 + humFit * 30 + rainFit * 15 + 15) * stageFit, 0, 100));
    const level = score >= 70 ? 'HIGH' : score >= 45 ? 'MODERATE' : score >= 25 ? 'LOW' : 'MINIMAL';
    const drivers = [];
    if (tempFit > 0.6) drivers.push(`Temperature ${temp}°C is in the ${lo}–${hi}°C favourable band`);
    if (t.hum && humFit > 0.6) drivers.push(`Humidity ${humidity}% ≥ ${t.hum}% threshold`);
    if (t.rainBoost && rain36 >= 5) drivers.push(`${rain36} mm rain forecast keeps leaves wet`);
    if (t.stages.includes(stageIdx)) drivers.push(`${STAGES[stageIdx]} is a vulnerable stage`);
    return { ...t, score, level, drivers,
      message: score >= 45
        ? `Conditions may favour ${t.name} development. ${t.inspect} Monitor over the next 3–5 days.`
        : `Low risk for ${t.name} right now. Routine weekly scouting is enough.` };
  }).sort((a, b) => b.score - a.score);
}

/** 7-day projection using a simple daily drift of the current weather. */
export function threatTrend({ crop, stageIdx, temp, humidity, rain36 }) {
  return Array.from({ length: 7 }, (_, d) => {
    const t = temp + Math.sin(d / 1.3) * 2.5;
    const h = clamp(humidity + Math.cos(d / 1.7) * 8, 20, 100);
    const r = d < 2 ? rain36 : Math.max(0, rain36 * (0.6 - d * 0.08));
    const top = assessThreats({ crop, stageIdx, temp: Math.round(t), humidity: Math.round(h), rain36: Math.round(r) })[0];
    const day = new Date(Date.now() + d * 86400000).toLocaleDateString('en-IN', { weekday: 'short' });
    return { day, risk: top ? top.score : 0, threat: top?.name };
  });
}

// ---------------- WaterWise: FAO-56 style crop water need ----------------
export const KC = { // crop coefficient by stage
  Wheat: [0.4, 0.75, 1.15, 0.9, 0.4], Rice: [1.05, 1.1, 1.2, 1.05, 0.9], Mustard: [0.35, 0.7, 1.1, 0.8, 0.35],
  Cotton: [0.35, 0.7, 1.15, 0.9, 0.6], Tomato: [0.6, 0.8, 1.15, 0.9, 0.7], Potato: [0.5, 0.75, 1.15, 0.85, 0.75]
};
export const SOILS = { Sandy: { awc: 60, label: 'Sandy (drains fast)' }, Loam: { awc: 140, label: 'Loam' }, Clay: { awc: 200, label: 'Clay (holds water)' } };
export const METHODS = { Flood: 0.6, Furrow: 0.7, Sprinkler: 0.8, Drip: 0.92 };

export function planIrrigation({ crop, stageIdx, soil, moisturePct, rain36, temp, humidity, method, acres, costPerHour, pumpLph }) {
  const et0 = clamp(0.0023 * (temp + 17.8) * Math.sqrt(12) * 15 * (1 - humidity / 200), 1.5, 9); // mm/day (Hargreaves-ish)
  const kc = (KC[crop] || KC.Wheat)[stageIdx] || 1;
  const etc = +(et0 * kc).toFixed(2);
  const awc = (SOILS[soil] || SOILS.Loam).awc; // mm per metre root zone
  const rootDepth = [0.2, 0.5, 0.8, 0.9, 0.9][stageIdx] || 0.6;
  const taw = awc * rootDepth; // total available water mm
  const current = taw * (clamp(moisturePct, 0, 100) / 100);
  const effRain = rain36 * 0.8;
  const deficit = Math.max(0, taw * 0.55 - (current + effRain)); // refill to 55% MAD
  const eff = METHODS[method] || 0.7;
  const grossMm = deficit / eff;
  const litres = grossMm * 4046.86 * (Number(acres) || 1); // 1 mm on 1 acre = 4046.86 L
  const hours = pumpLph ? litres / pumpLph : 0;
  const cost = Math.round(hours * (Number(costPerHour) || 0));
  const daysToStress = etc > 0 ? Math.max(0, Math.floor((current + effRain - taw * 0.45) / etc)) : 9;
  const needed = deficit > 3 && rain36 < 15;
  const stress = daysToStress <= 1 ? 'HIGH' : daysToStress <= 3 ? 'MODERATE' : 'LOW';
  const schedule = Array.from({ length: 7 }, (_, d) => {
    const m = clamp(((current + effRain - etc * d) / taw) * 100, 0, 100);
    return { day: new Date(Date.now() + d * 86400000).toLocaleDateString('en-IN', { weekday: 'short' }), moisture: Math.round(m), threshold: 45 };
  });
  return {
    et0: +et0.toFixed(2), etc, kc, taw: Math.round(taw), needed, stress, daysToStress,
    netMm: +deficit.toFixed(1), grossRange: [Math.round(grossMm * 0.85), Math.round(grossMm * 1.15)],
    litres: Math.round(litres), hours: +hours.toFixed(1), cost, schedule,
    inspectAt: temp >= 32 ? 'Early morning (5–8 AM) — avoid midday losses' : 'Morning or evening',
    advice: !needed
      ? (rain36 >= 15 ? `Skip irrigation — ${rain36} mm rain expected. Check field drainage instead.` : 'Soil moisture is adequate. Re-check in 2 days with the finger/khurpi test at 10 cm depth.')
      : `Irrigation may be needed within ${Math.max(1, daysToStress)} day(s). Apply roughly ${Math.round(grossMm * 0.85)}–${Math.round(grossMm * 1.15)} mm by ${method}.`
  };
}

// ---------------- Input Guardian: label check (no invented doses) ----------------
// Small reference set (CIB&RC registered actives — label info must be read from the product itself).
export const PRODUCT_DB = [
  { name: 'Propiconazole 25% EC', group: 'Fungicide (Triazole)', crops: ['Wheat', 'Rice'], phi: 30, ppe: 'Gloves, mask, full sleeves', banned: false },
  { name: 'Mancozeb 75% WP', group: 'Fungicide (Dithiocarbamate)', crops: ['Wheat', 'Potato', 'Tomato', 'Rice'], phi: 7, ppe: 'Gloves, mask', banned: false },
  { name: 'Imidacloprid 17.8% SL', group: 'Insecticide (Neonicotinoid)', crops: ['Cotton', 'Rice', 'Tomato'], phi: 7, ppe: 'Gloves, mask, goggles', banned: false },
  { name: 'Chlorpyrifos 20% EC', group: 'Insecticide (OP)', crops: ['Rice', 'Cotton'], phi: 15, ppe: 'Full PPE kit', banned: false, restricted: true },
  { name: 'Tricyclazole 75% WP', group: 'Fungicide', crops: ['Rice'], phi: 25, ppe: 'Gloves, mask', banned: false },
  { name: 'Thiamethoxam 25% WG', group: 'Insecticide (Neonicotinoid)', crops: ['Cotton', 'Rice', 'Mustard'], phi: 14, ppe: 'Gloves, mask, goggles', banned: false },
  { name: 'Urea 46% N', group: 'Fertilizer', crops: ['Wheat', 'Rice', 'Mustard', 'Cotton', 'Tomato', 'Potato'], phi: 0, ppe: 'Gloves', banned: false },
  { name: 'DAP 18:46:0', group: 'Fertilizer', crops: ['Wheat', 'Rice', 'Mustard', 'Cotton', 'Tomato', 'Potato'], phi: 0, ppe: 'Gloves', banned: false },
  { name: 'Monocrotophos 36% SL', group: 'Insecticide (OP)', crops: [], phi: 0, ppe: '—', banned: true },
  { name: 'Endosulfan 35% EC', group: 'Insecticide (OC)', crops: [], phi: 0, ppe: '—', banned: true }
];

export function checkProduct({ name, crop, expiry, batch }) {
  const q = (name || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const match = PRODUCT_DB.find((p) => q && (p.name.toLowerCase().includes(q) || q.includes(p.name.toLowerCase().split(' ')[0])));
  const flags = [];
  if (!match) flags.push({ level: 'warn', text: 'Product not found in reference list — verify registration number (CIR No.) on label with your KVK / agri officer.' });
  if (match?.banned) flags.push({ level: 'danger', text: 'This active ingredient is BANNED / phased out in India. Do not use. Report the seller.' });
  if (match?.restricted) flags.push({ level: 'warn', text: 'Restricted use — follow label strictly; avoid near water bodies and bees.' });
  if (match && crop && !match.banned && !match.crops.includes(crop)) flags.push({ level: 'warn', text: `Label is not listed for ${crop}. Do not use off-label.` });
  if (expiry) {
    const days = Math.round((new Date(expiry) - new Date()) / 86400000);
    if (days < 0) flags.push({ level: 'danger', text: `Expired ${-days} day(s) ago — do not use.` });
    else if (days < 60) flags.push({ level: 'warn', text: `Expires in ${days} day(s).` });
  } else flags.push({ level: 'warn', text: 'No expiry date entered — check the label.' });
  if (!batch) flags.push({ level: 'warn', text: 'Batch number missing — needed for complaints / insurance.' });
  const status = flags.some((f) => f.level === 'danger') ? 'UNSAFE' : flags.length ? 'CHECK' : 'OK';
  return { match, flags, status };
}

// ---------------- Harvest Learning ----------------
export function harvestInsights(cycles) {
  const rows = cycles.map((c) => {
    const d = c.data || {};
    const cost = ['seed', 'fertilizer', 'pesticide', 'labour', 'irrigation', 'other'].reduce((a, k) => a + (Number(d[k]) || 0), 0);
    const revenue = (Number(d.yieldQ) || 0) * (Number(d.price) || 0);
    const acres = Number(d.acres) || 1;
    return { id: c.id, crop: c.crop, season: d.season || c.date, cost, revenue, profit: revenue - cost, yieldPerAcre: +((Number(d.yieldQ) || 0) / acres).toFixed(1), problems: d.problems || [], helpful: d.helpful || [], lesson: d.lesson || '' };
  });
  const lessons = [];
  const byCrop = {};
  rows.forEach((r) => { (byCrop[r.crop] = byCrop[r.crop] || []).push(r); });
  Object.entries(byCrop).forEach(([crop, rs]) => {
    const counts = {};
    rs.forEach((r) => r.problems.forEach((p) => { counts[p] = (counts[p] || 0) + 1; }));
    Object.entries(counts).forEach(([p, n]) => {
      lessons.push({ crop, text: n > 1 ? `${p} hit your ${crop} in ${n} seasons — plan prevention before sowing.` : `Last ${crop} season you faced ${p}. Watch for it early this time.`, weight: n });
    });
    if (rs.length >= 2) {
      const best = [...rs].sort((a, b) => b.profit - a.profit)[0];
      lessons.push({ crop, text: `Your best ${crop} season was ${best.season} (₹${best.profit.toLocaleString('en-IN')} profit). Repeat what worked: ${best.helpful.join(', ') || 'see notes'}.`, weight: 1 });
    }
    rs.filter((r) => r.lesson).slice(0, 2).forEach((r) => lessons.push({ crop, text: `Your note (${r.season}): “${r.lesson}”`, weight: 0.5 }));
  });
  return { rows, lessons: lessons.sort((a, b) => b.weight - a.weight) };
}
