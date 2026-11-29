/**
 * CropShield 360 — Dawai (medicine) prescription for the Recovery Doctor.
 * For every damage cause: which product to buy, dose per acre, how much to buy for
 * the farmer's acres and the approximate shop price. Indicative KVK/ICAR-style
 * practice; the farmer must confirm label dose with the local KVK / dealer.
 */
const M = (en, hi, kind, dose, unit, price, packUnit, when) => ({ en, hi, kind, dose, unit, price, packUnit, when });

// price = ₹ per unit (kg / litre / piece)
const BY_CAUSE = {
  flood: [
    M('Carbendazim 50% WP (fungicide)', 'कार्बेन्डाजिम 50% WP (फफूंदनाशक)', 'chemical', 0.2, 'kg', 900, 'kg', 'Day 5–7, after water drains'),
    M('Urea (46% N) top-dress', 'यूरिया (46% N) ऊपर से', 'fertiliser', 15, 'kg', 6, 'kg', 'Day 3–4, soil firm'),
    M('Zinc sulphate 21%', 'जिंक सल्फेट 21%', 'fertiliser', 5, 'kg', 70, 'kg', 'Day 3–4'),
    M('Trichoderma viride (bio-fungicide)', 'ट्राइकोडर्मा विरिडी (जैविक)', 'organic', 1, 'kg', 160, 'kg', 'Organic option, mix with FYM')
  ],
  hail: [
    M('Copper oxychloride 50% WP', 'कॉपर ऑक्सीक्लोराइड 50% WP', 'chemical', 0.5, 'kg', 600, 'kg', 'Day 2–4'),
    M('NPK 19:19:19 water-soluble', 'NPK 19:19:19 (घुलनशील)', 'fertiliser', 1, 'kg', 130, 'kg', 'Day 5–8, foliar spray'),
    M('Seaweed extract (bio-stimulant)', 'समुद्री शैवाल अर्क (बायो-स्टिमुलेंट)', 'organic', 0.25, 'L', 800, 'L', 'Organic option for regrowth')
  ],
  wind: [
    M('Potash (MOP 60%) for stem strength', 'पोटाश (MOP 60%) तना मज़बूती', 'fertiliser', 10, 'kg', 34, 'kg', 'Day 3–5'),
    M('Mancozeb 75% WP (rot prevention)', 'मैंकोज़ेब 75% WP (सड़न रोकथाम)', 'chemical', 0.6, 'kg', 450, 'kg', 'Day 2–3 if lodged crop touches wet soil'),
    M('Jute twine for tying bundles', 'गट्ठर बांधने की सुतली', 'material', 1, 'kg', 120, 'kg', 'Day 0–2')
  ],
  pest: [
    M('Emamectin benzoate 5% SG (insecticide)', 'इमामेक्टिन बेंजोएट 5% SG (कीटनाशक)', 'chemical', 0.08, 'kg', 2600, 'kg', 'Day 1, evening spray'),
    M('Neem oil 1500 ppm', 'नीम तेल 1500 ppm', 'organic', 1, 'L', 450, 'L', 'Organic option / second round'),
    M('Pheromone traps + lures', 'फेरोमोन ट्रैप + ल्यूर', 'bio', 5, 'pcs', 60, 'pc', 'Day 2–4')
  ],
  disease: [
    M('Propiconazole 25% EC (rust / blight)', 'प्रोपिकोनाज़ोल 25% EC (रतुआ / झुलसा)', 'chemical', 0.2, 'L', 1400, 'L', 'Day 1–2, first spray'),
    M('Mancozeb 75% WP (second spray)', 'मैंकोज़ेब 75% WP (दूसरा छिड़काव)', 'chemical', 0.6, 'kg', 450, 'kg', 'Day 7–10 if new spots'),
    M('Potassium (SOP 0:0:50) foliar', 'पोटैशियम (SOP 0:0:50) छिड़काव', 'fertiliser', 1, 'kg', 160, 'kg', 'Day 7–10'),
    M('Pseudomonas fluorescens (bio)', 'स्यूडोमोनास फ्लोरेसेंस (जैविक)', 'organic', 1, 'kg', 180, 'kg', 'Organic option')
  ],
  drought: [
    M('Potassium nitrate 13:0:45 (1%)', 'पोटैशियम नाइट्रेट 13:0:45 (1%)', 'fertiliser', 2, 'kg', 140, 'kg', 'Day 3–5, foliar'),
    M('Urea for 2% foliar spray', 'यूरिया 2% छिड़काव', 'fertiliser', 4, 'kg', 6, 'kg', 'Day 3–5'),
    M('Paddy straw mulch', 'पुआल मल्च', 'material', 10, 'bundle', 40, 'bundle', 'Day 2–3')
  ],
  heat: [
    M('Potassium nitrate 13:0:45 (1%)', 'पोटैशियम नाइट्रेट 13:0:45 (1%)', 'fertiliser', 2, 'kg', 140, 'kg', 'Day 1–3'),
    M('Salicylic acid (stress relief)', 'सैलिसिलिक एसिड (तनाव राहत)', 'chemical', 0.05, 'kg', 1600, 'kg', 'Day 1–3 as advised by KVK'),
    M('Seaweed extract (bio-stimulant)', 'समुद्री शैवाल अर्क', 'organic', 0.25, 'L', 800, 'L', 'Organic option')
  ],
  frost: [
    M('Wettable sulphur 80% WDG', 'घुलनशील गंधक 80% WDG', 'chemical', 1, 'kg', 140, 'kg', 'Day 1–2'),
    M('Thiourea 0.05% (cold tolerance)', 'थायोयूरिया 0.05%', 'chemical', 0.1, 'kg', 900, 'kg', 'Day 1–2'),
    M('NPK 19:19:19 water-soluble', 'NPK 19:19:19 (घुलनशील)', 'fertiliser', 1, 'kg', 130, 'kg', 'Day 5–10 for new shoots')
  ]
};

const round = (n, dp = 2) => Math.round(n * 10 ** dp) / 10 ** dp;

/**
 * Shopping list for the farmer's acres. Organic items are listed as alternatives
 * and are not added to the main total.
 */
export function prescribeDawai(cause, acres = 1) {
  const A = Math.max(0.1, Number(acres) || 1);
  const list = (BY_CAUSE[cause] || BY_CAUSE.pest).map(m => {
    const qty = round(m.dose * A);
    return { ...m, qty, cost: Math.round(qty * m.price), alternative: m.kind === 'organic' };
  });
  const total = list.filter(m => !m.alternative).reduce((s, m) => s + m.cost, 0);
  const organicTotal = list.filter(m => m.alternative).reduce((s, m) => s + m.cost, 0);
  return { items: list, total, organicTotal, perAcre: Math.round(total / A) };
}

export const DAWAI_CAUSES = Object.keys(BY_CAUSE);
