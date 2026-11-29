/** Khet Report Card: turns one crop + today's weather into a traffic-light verdict a farmer understands. */
import { healthScore } from '../components/twin/fieldModel';

export function fieldReport(crop, weather = {}) {
  const health = healthScore(crop);
  const wind = Number(weather.windSpeedKmh || 0);
  const rain = Number(weather.expectedRainfallMm || 0);
  const damage = Number(crop.damagePercent || 0);
  const stage = String(crop.growthStage || '').toLowerCase();
  const ripe = stage.includes('harvest') || Number(crop.stageProgress || 0) >= 90;

  let level = 'good';
  if (health < 60 || damage >= 25) level = 'danger';
  else if (health < 80 || damage > 0 || rain >= 20 || wind >= 25) level = 'watch';

  let action = { en: 'All good — keep normal watering and check leaves once a week.', hi: 'सब ठीक है — सामान्य सिंचाई करें, हफ्ते में एक बार पत्ते देखें।', tab: 'action-planner' };
  if (level === 'danger') action = damage >= 25
    ? { en: 'Crop is damaged. Open Recovery Doctor to see medicine, cost and whether to save it.', hi: 'फसल को नुकसान है। रिकवरी डॉक्टर खोलें — दवा, खर्च और बचाएं या छोड़ें।', tab: 'recover-let-go' }
    : { en: 'Health is low. Take a leaf photo in AI Disease Detection today.', hi: 'सेहत कम है। आज ही AI फसल डॉक्टर में पत्ते की फोटो लें।', tab: 'disease-scanner' };
  else if (ripe && rain >= 10) action = { en: 'Crop is ready and rain is coming — harvest first.', hi: 'फसल तैयार है और बारिश आने वाली है — पहले कटाई करें।', tab: 'action-planner' };
  else if (wind >= 15 || rain >= 10) action = { en: 'Do not spray today (wind/rain). Clear drainage channels.', hi: 'आज दवा न छिड़कें (हवा/बारिश)। नालियां साफ करें।', tab: 'climate-risk' };
  else if (level === 'watch') action = { en: 'Keep an eye — scan a leaf photo if spots appear.', hi: 'नज़र रखें — धब्बे दिखें तो पत्ते की फोटो स्कैन करें।', tab: 'disease-scanner' };

  return { health, level, ripe, damage, action };
}

export function farmSummary(crops = [], weather = {}) {
  const reports = crops.map((c) => ({ crop: c, ...fieldReport(c, weather) }));
  const avg = reports.length ? Math.round(reports.reduce((s, r) => s + r.health, 0) / reports.length) : 0;
  return {
    reports, avg,
    good: reports.filter((r) => r.level === 'good').length,
    watch: reports.filter((r) => r.level === 'watch').length,
    danger: reports.filter((r) => r.level === 'danger').length,
    acres: reports.reduce((s, r) => s + (Number(r.crop.acres) || 0), 0),
  };
}
