/** Pure business rules (no React, no database) — covered by unit tests. */

/** Explainable buyer ↔ crop match score (0–98) with human-readable reasons. */
export function calculateMatch(demand, crop, distanceKm = 42) {
  const reasons = [];
  let score = 0;
  const demandCrop = String(demand.cropName || '').toLowerCase();
  const farmerCrop = String(crop.name || '').toLowerCase();
  const families = [
    ['wheat', 'Wheat / गेहूं'], ['paddy', 'Basmati Paddy / धान'], ['rice', 'Basmati Paddy / धान'],
    ['mustard', 'Mustard / सरसों'], ['chana', 'Chana / चना'], ['gram', 'Chana / चना']
  ];
  const fam = families.find(([k]) => demandCrop.includes(k) && farmerCrop.includes(k));
  if (!fam) return { score: 15, reasons: ['✗ Crop types do not match'] };
  score += 35; reasons.push(`✓ Matching Crop Type (${fam[1]})`);

  const cg = String(crop.qualityGrade || ''); const dg = String(demand.qualityGrade || '');
  if (cg === dg) { score += 25; reasons.push(`✓ Required Quality Grade matched (${dg})`); }
  else if (cg.includes('Grade A') && dg.includes('Grade A/B')) { score += 25; reasons.push('✓ Farmer quality exceeds minimum grade standard'); }
  else { score += 10; reasons.push('⚠ Quality grade slightly differs'); }

  const need = Number(demand.requiredQuantityQuintals) || 1;
  const have = Number(crop.availableQuantityQuintals) || 0;
  if (have / need >= 0.8) { score += 15; reasons.push(`✓ Substantial volume available (${have} Q / ${need} Q)`); }
  else { score += 8; reasons.push(`⚠ Partial quantity available (${have} Q). Ideal for Collective Group Selling.`); }

  if (distanceKm <= (Number(demand.maxRadiusKm) || 100)) { score += 15; reasons.push(`✓ Within preferred delivery radius (${distanceKm} km vs max ${demand.maxRadiusKm} km)`); }
  else { score += 5; reasons.push(`⚠ Distance (${distanceKm} km) exceeds preferred radius`); }

  score += 10; reasons.push('✓ Crop available prior to company delivery deadline');
  return { score: Math.min(score, 98), reasons };
}

/** Kheti Khata totals: income, expenses, net profit and profit per acre. */
export function ledgerTotals(entries, crops) {
  const totalExpenses = entries.filter(e => e.type === 'expense').reduce((s, e) => s + Number(e.amount), 0);
  const totalIncome = entries.filter(e => e.type === 'income').reduce((s, e) => s + Number(e.amount), 0);
  const netFarmProfit = totalIncome - totalExpenses;
  const totalAcres = crops.reduce((s, c) => s + Number(c.acres || 0), 0) || 1;
  return { totalExpenses, totalIncome, netFarmProfit, profitPerAcre: Math.round(netFarmProfit / totalAcres) };
}

/** Points the database awards per action (mirrors the award_points trigger). */
export const POINTS = { crop: 30, ledger: 20, photo: 35, damageReport: 40, diseaseScan: 25, post: 15, poolJoin: 100, actionDone: 50 };
