/** Pure helpers that turn the farmer's crops + live weather into 3D field plots. */

export const CROP_KIND = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('wheat') || n.includes('गेहूं')) return 'wheat';
  if (n.includes('paddy') || n.includes('rice') || n.includes('धान')) return 'paddy';
  if (n.includes('mustard') || n.includes('सरसों')) return 'mustard';
  if (n.includes('chana') || n.includes('gram')) return 'pulse';
  return 'veg';
};

const LAYOUT = [
  { x: -5.2, z: -3.6 }, { x: 5.2, z: -3.6 }, { x: -5.2, z: 4.4 }, { x: 5.2, z: 4.4 }
];

/** Health 0–100 from the stored status text and damage percent. */
export function healthScore(crop) {
  const s = String(crop.healthStatus || '').toLowerCase();
  let h = 90;
  if (s.includes('risk') || s.includes('moisture')) h = 74;
  if (s.includes('disease') || s.includes('poor')) h = 55;
  if (s.includes('healthy') || s.includes('good') || s.includes('स्वस्थ')) h = 92;
  return Math.max(10, Math.min(100, Math.round(h - Number(crop.damagePercent || 0) * 0.8)));
}

export function buildFields(crops, weather) {
  const humidity = Number(weather?.humidityPercent ?? 60);
  const rain = Number(weather?.expectedRainfallMm ?? 0);
  const list = (crops && crops.length ? crops : []).slice(0, 4);
  return list.map((c, i) => {
    const health = healthScore(c);
    const moisture = Math.max(15, Math.min(95, Math.round(humidity * 0.55 + rain * 0.6 + (CROP_KIND(c.name) === 'paddy' ? 18 : 0))));
    const riskScore = Math.round((100 - health) * 0.6 + Math.max(0, moisture - 60) * 0.5 + (Number(weather?.windSpeedKmh || 0) > 25 ? 12 : 0));
    const risk = riskScore >= 35 ? 'High' : riskScore >= 18 ? 'Moderate' : 'Low';
    const acres = Number(c.acres) || 1;
    const size = Math.max(3.2, Math.min(7.5, 2.4 + Math.sqrt(acres) * 1.4));
    return {
      id: c.id, idx: i, label: String.fromCharCode(65 + i), name: c.name, variety: c.variety, acres,
      kind: CROP_KIND(c.name), stage: c.growthStage, progress: Number(c.stageProgress || 50),
      health, moisture, risk, riskScore, ndvi: +(0.25 + health / 160).toFixed(2),
      x: LAYOUT[i].x, z: LAYOUT[i].z, w: size, d: size * 0.78
    };
  });
}

/** Colour of a plot for the selected analysis layer. */
export function layerColor(field, layer) {
  if (layer === 'moisture') return field.moisture > 70 ? '#2f7fb8' : field.moisture > 45 ? '#7fb6d6' : '#d4a85c';
  if (layer === 'risk') return field.risk === 'High' ? '#d0584a' : field.risk === 'Moderate' ? '#e0a83e' : '#4f9f68';
  if (layer === 'ndvi') {
    const v = field.ndvi;
    return v > 0.8 ? '#1e7a3c' : v > 0.7 ? '#4f9f45' : v > 0.6 ? '#a7bf3f' : v > 0.5 ? '#e2b33d' : '#c9563e';
  }
  return null; // natural crop colours
}
