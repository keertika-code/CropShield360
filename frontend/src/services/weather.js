/**
 * Live weather + hazard scoring from Open-Meteo (free, no API key).
 * Falls back silently to the caller's existing data if offline / blocked.
 */
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function scoreHazard({ rain36, maxGust, temp }) {
  const rainPts = clamp(rain36, 0, 60);              // 60mm+ => full 60 pts
  const windPts = clamp((maxGust - 25) * 0.8, 0, 25); // gusts above 25 km/h
  const tempPts = temp >= 40 ? 15 : temp >= 36 ? 8 : temp <= 2 ? 15 : temp <= 6 ? 8 : 0;
  const riskScore = Math.round(clamp(rainPts + windPts + tempPts, 0, 100));
  const severity = riskScore >= 75 ? 'CRITICAL' : riskScore >= 50 ? 'HIGH' : riskScore >= 25 ? 'MEDIUM' : 'LOW';
  return { riskScore, severity };
}

export async function fetchLiveWeather(lat, lng, signal) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,precipitation` +
    `&hourly=precipitation,precipitation_probability,wind_gusts_10m&forecast_days=3&timezone=auto`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Weather HTTP ${res.status}`);
  const d = await res.json();

  const nowIdx = Math.max(0, d.hourly.time.findIndex(t => new Date(t) >= new Date(d.current.time)));
  const next = (arr) => arr.slice(nowIdx, nowIdx + 36);
  const rain36 = next(d.hourly.precipitation).reduce((a, b) => a + (b || 0), 0);
  const maxGust = Math.max(d.current.wind_gusts_10m || 0, ...next(d.hourly.wind_gusts_10m).map(v => v || 0));
  const maxProb = Math.max(0, ...next(d.hourly.precipitation_probability).map(v => v || 0));
  const temp = d.current.temperature_2m;
  const wind = d.current.wind_speed_10m;
  const humidity = d.current.relative_humidity_2m;
  const { riskScore, severity } = scoreHazard({ rain36, maxGust, temp });

  const triggerFactors = [];
  if (rain36 >= 10) triggerFactors.push(`Forecast ${rain36.toFixed(0)} mm rain in next 36h (${maxProb}% peak probability)`);
  if (maxGust >= 30) triggerFactors.push(`Wind gusts up to ${maxGust.toFixed(0)} km/h — lodging & spray-drift risk`);
  if (wind > 12) triggerFactors.push(`Current wind ${wind.toFixed(0)} km/h exceeds 12 km/h safe pesticide limit`);
  if (temp >= 36) triggerFactors.push(`Heat stress: ${temp.toFixed(0)}°C — irrigate in early morning/evening`);
  if (temp <= 6) triggerFactors.push(`Cold/frost risk: ${temp.toFixed(0)}°C — protect sensitive crops`);
  if (humidity >= 85) triggerFactors.push(`High humidity ${humidity}% — fungal disease pressure`);
  if (!triggerFactors.length) triggerFactors.push('No significant hazard in the next 36 hours — normal field operations are safe');

  const hazardType =
    rain36 >= 25 && maxGust >= 35 ? 'Heavy Rainfall & Strong Winds (भारी बारिश व तेज़ हवा)'
    : rain36 >= 25 ? 'Heavy Rainfall (भारी बारिश)'
    : maxGust >= 35 ? 'Strong Gusty Winds (तेज़ हवाएं)'
    : temp >= 38 ? 'Heatwave (लू / गर्मी)'
    : temp <= 4 ? 'Cold Wave / Frost (शीत लहर / पाला)'
    : 'Stable Conditions (स्थिर मौसम)';

  return {
    isLive: true,
    fetchedAt: new Date().toISOString(),
    hazardType,
    severity,
    riskScore,
    confidence: clamp(Math.round(70 + maxProb * 0.2), 70, 92),
    forecastWindowHours: 36,
    expectedRainfallMm: Math.round(rain36),
    windSpeedKmh: Math.round(wind),
    temperatureC: Math.round(temp),
    humidityPercent: Math.round(humidity),
    triggerFactors,
    actionWindow: riskScore >= 50
      ? 'Act within the next 12–18 hours before conditions deteriorate'
      : 'No urgent action window — continue routine monitoring'
  };
}
