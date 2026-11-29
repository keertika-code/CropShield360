// Comprehensive Mock Data for CropShield 360

export const INITIAL_CROPS = [
  {
    id: 'crop-1',
    name: 'Wheat (गेहूं)',
    variety: 'Sharbati / HD-3086',
    acres: 8.5,
    growthStage: 'Harvest-Ready (कटाई हेतु तैयार)',
    stageProgress: 92,
    expectedYieldQuintals: 420,
    availableQuantityQuintals: 420,
    expectedHarvestDate: '2026-11-04',
    expectedPricePerQuintal: 2320,
    qualityGrade: 'Grade A',
    farmingMethod: 'Natural / Integrated',
    location: 'Karnal, Haryana (करनाल, हरियाणा)',
    lat: 29.6857,
    lng: 76.9905,
    healthStatus: 'Good (स्वस्थ)',
    damagePercent: 0,
    lastSprayedDate: '2026-10-18'
  },
  {
    id: 'crop-2',
    name: 'Paddy / Rice (धान)',
    variety: 'Pusa Basmati 1121',
    acres: 12.0,
    growthStage: 'Grain Filling (दाना भराव)',
    stageProgress: 78,
    expectedYieldQuintals: 580,
    availableQuantityQuintals: 580,
    expectedHarvestDate: '2026-11-20',
    expectedPricePerQuintal: 3850,
    qualityGrade: 'Grade A (Export)',
    farmingMethod: 'Direct Seeded Rice (DSR)',
    location: 'Karnal, Haryana',
    lat: 29.6910,
    lng: 76.9850,
    healthStatus: 'High Moisture Risk',
    damagePercent: 12,
    lastSprayedDate: '2026-10-12'
  },
  {
    id: 'crop-3',
    name: 'Mustard (सरसों)',
    variety: 'Pusa Bold',
    acres: 4.0,
    growthStage: 'Vegetative (वानस्पतिक)',
    stageProgress: 35,
    expectedYieldQuintals: 75,
    availableQuantityQuintals: 75,
    expectedHarvestDate: '2027-02-15',
    expectedPricePerQuintal: 5400,
    qualityGrade: 'Grade A',
    farmingMethod: 'Conventional',
    location: 'Karnal, Haryana',
    lat: 29.6700,
    lng: 76.9950,
    healthStatus: 'Healthy',
    damagePercent: 0,
    lastSprayedDate: '2026-10-05'
  }
];

export const INITIAL_WEATHER_ALERT = {
  region: 'Karnal, Haryana & Surrounding Districts',
  hazardType: 'Unseasonal Heavy Rainfall & Strong Gusty Winds',
  severity: 'HIGH', // LOW, MEDIUM, HIGH, CRITICAL
  riskScore: 84, // out of 100
  confidence: 91, // %
  forecastWindowHours: 36, // Next 36 hours
  expectedRainfallMm: 58,
  windSpeedKmh: 38,
  temperatureC: 24,
  humidityPercent: 88,
  triggerFactors: [
    'Western Disturbance approaching North-West India (WD-402)',
    'High soil moisture index (82% saturation)',
    'Wheat crop at 92% maturity (High shattering & lodging vulnerability)',
    'Wind speed expected to exceed safe pesticide spray limit of 15 km/h'
  ],
  actionWindow: 'Next 18 hours are critical before downpour begins'
};

export const DAWAI_DIRECTORY = [
  {
    id: 'chem-1',
    tradeName: 'Amistar Top (Azoxystrobin + Difenoconazole)',
    targetDisease: 'Rust, Sheath Blight, Blast (रतुआ, झुलसा)',
    minRainfastHours: 4,
    maxSafeWindSpeed: 12,
    ppeRequired: ['Chemical Resistant Gloves', 'N95 Respirator Mask', 'Eye Goggles', 'Full Coveralls'],
    ecoToxicity: 'Highly toxic to aquatic life; keep away from water bodies. Safe for bees if sprayed at dusk.',
    safeDosagePerAcre: '200 ml in 150 Liters of water'
  },
  {
    id: 'chem-2',
    tradeName: 'Confidor (Imidacloprid 17.8% SL)',
    targetDisease: 'Aphids, Jassids, Brown Plant Hopper (माहू, फुदका)',
    minRainfastHours: 6,
    maxSafeWindSpeed: 10,
    ppeRequired: ['Rubber Gloves', 'Face Shield', 'Boots'],
    ecoToxicity: 'CRITICAL: Severe risk to pollinators (Honeybees). STRICTLY DO NOT SPRAY during flowering hours (10 AM - 4 PM).',
    safeDosagePerAcre: '50-60 ml in 120 Liters of water'
  },
  {
    id: 'chem-3',
    tradeName: 'Natasha (Chlorantraniliprole 18.5% SC)',
    targetDisease: 'Stem Borer, Leaf Folder (तना छेदक, पत्ता लपेटक)',
    minRainfastHours: 3,
    maxSafeWindSpeed: 15,
    ppeRequired: ['Protective Mask', 'Gloves'],
    ecoToxicity: 'Relatively safe for beneficial insects once dry. Moderately toxic to aquatic invertebrates.',
    safeDosagePerAcre: '60 ml in 150 Liters of water'
  },
  {
    id: 'chem-4',
    tradeName: 'Bavistin (Carbendazim 50% WP)',
    targetDisease: 'Seedling blight, Collar rot (उकठा, तना गलन)',
    minRainfastHours: 5,
    maxSafeWindSpeed: 12,
    ppeRequired: ['Dust Mask', 'Gloves', 'Full Sleeve Clothing'],
    ecoToxicity: 'Broad spectrum fungicide. Avoid inhalation of wettable powder dust.',
    safeDosagePerAcre: '250 gm in 150 Liters of water'
  }
];

export const COMPANY_DEMANDS = [
  {
    id: 'dem-101',
    buyerName: 'ITC Agri-Business Division',
    buyerType: 'Food FMCG Enterprise',
    isVerified: true,
    verificationBadge: 'Verified Enterprise (GST & FSSAI Audited)',
    cropName: 'Wheat (गेहूं)',
    variety: 'Sharbati / HD-3086',
    qualityGrade: 'Grade A',
    requiredQuantityQuintals: 500,
    fulfilledQuantityQuintals: 120,
    priceRangeMin: 2300,
    priceRangeMax: 2420,
    requiredByDate: '2026-11-12',
    deliveryLocation: 'ITC Procurement Hub, GT Road, Karnal (42 km away)',
    maxRadiusKm: 80,
    organicPreferred: false,
    paymentTerms: '100% Direct Bank Transfer within 48h of weighment',
    contactPerson: 'Vikram Joshi (Head of Procurement)',
    notes: 'Grain moisture must be below 12.5%. High luster preferred.'
  },
  {
    id: 'dem-102',
    buyerName: 'Adani Wilmar Limited',
    buyerType: 'Agri Processing & Oils',
    isVerified: true,
    verificationBadge: 'Verified Corporate Buyer',
    cropName: 'Mustard (सरसों)',
    variety: 'Pusa Bold / 42% Oil',
    qualityGrade: 'Grade A',
    requiredQuantityQuintals: 300,
    fulfilledQuantityQuintals: 60,
    priceRangeMin: 5500,
    priceRangeMax: 5750,
    requiredByDate: '2027-02-28',
    deliveryLocation: 'Adani Logistics Depot, Panipat (55 km away)',
    maxRadiusKm: 120,
    organicPreferred: false,
    paymentTerms: 'T+1 Escrow payment via e-NAM / Bank',
    contactPerson: 'Sanjay Sharma',
    notes: 'Premium incentive of ₹50/quintal if oil content exceeds 41.5%.'
  },
  {
    id: 'dem-103',
    buyerName: 'BigBasket Organic Sourcing',
    buyerType: 'Retail & E-commerce',
    isVerified: true,
    verificationBadge: 'Verified Organic Buyer',
    cropName: 'Paddy / Rice (धान)',
    variety: 'Pusa Basmati 1121',
    qualityGrade: 'Grade A (Export)',
    requiredQuantityQuintals: 800,
    fulfilledQuantityQuintals: 250,
    priceRangeMin: 3900,
    priceRangeMax: 4150,
    requiredByDate: '2026-11-25',
    deliveryLocation: 'Kundli Cold Storage, Sonipat (72 km away)',
    maxRadiusKm: 100,
    organicPreferred: true,
    paymentTerms: 'Advance 20% on booking, 80% on dispatch',
    contactPerson: 'Pooja Nair',
    notes: 'Export-grade long grain aroma required. Zero pesticide residue test certificate needed.'
  },
  {
    id: 'dem-104',
    buyerName: 'Patanjali Foods Limited',
    buyerType: 'Herbal & Food Producer',
    isVerified: true,
    verificationBadge: 'Verified Enterprise',
    cropName: 'Wheat (गेहूं)',
    variety: 'All Milling Varieties',
    qualityGrade: 'Grade A/B',
    requiredQuantityQuintals: 1000,
    fulfilledQuantityQuintals: 400,
    priceRangeMin: 2280,
    priceRangeMax: 2360,
    requiredByDate: '2026-11-18',
    deliveryLocation: 'Patanjali Food Park, Haridwar / Saharanpur Hub',
    maxRadiusKm: 130,
    organicPreferred: false,
    paymentTerms: 'Direct RTGS within 24 hours of gate receipt',
    contactPerson: 'Harishankar Tyagi',
    notes: 'Open for collective group selling orders of 200+ quintals.'
  }
];

export const MANDI_BHAV_DATA = [
  {
    mandiName: 'Karnal New Grain Market (करनाल मंडी)',
    crop: 'Wheat (गेहूं)',
    todayPrice: 2310,
    yesterdayPrice: 2290,
    minPrice: 2240,
    maxPrice: 2360,
    distanceKm: 18,
    transportCostPerQ: 45,
    trend: 'up', // 'up', 'down', 'stable'
    historical30Days: [2220, 2235, 2230, 2250, 2260, 2255, 2270, 2280, 2275, 2290, 2295, 2300, 2310]
  },
  {
    mandiName: 'Panipat APMC Market (पानीपत मंडी)',
    crop: 'Wheat (गेहूं)',
    todayPrice: 2345,
    yesterdayPrice: 2330,
    minPrice: 2280,
    maxPrice: 2380,
    distanceKm: 44,
    transportCostPerQ: 85,
    trend: 'up',
    historical30Days: [2250, 2265, 2260, 2285, 2290, 2300, 2315, 2320, 2335, 2340, 2330, 2345]
  },
  {
    mandiName: 'Khanna Grain Market (खन्ना मंडी - Asia Largest)',
    crop: 'Wheat (गेहूं)',
    todayPrice: 2380,
    yesterdayPrice: 2390,
    minPrice: 2320,
    maxPrice: 2420,
    distanceKm: 125,
    transportCostPerQ: 160,
    trend: 'stable',
    historical30Days: [2300, 2320, 2340, 2355, 2370, 2380, 2385, 2390, 2385, 2390, 2380]
  },
  {
    mandiName: 'Karnal New Grain Market',
    crop: 'Paddy Basmati 1121',
    todayPrice: 3880,
    yesterdayPrice: 3820,
    minPrice: 3750,
    maxPrice: 3950,
    distanceKm: 18,
    transportCostPerQ: 45,
    trend: 'up',
    historical30Days: [3650, 3680, 3720, 3750, 3790, 3810, 3840, 3820, 3860, 3880]
  }
];

export const KHETI_KHATA_ENTRIES = [
  { id: 'kk-1', type: 'expense', category: 'Certified Seeds (बीज)', amount: 14500, date: '2026-06-25', description: 'HD-3086 Foundation Seed 12 bags from KVK' },
  { id: 'kk-2', type: 'expense', category: 'Fertilizer (DAP/Urea/Zinc)', amount: 26800, date: '2026-07-10', description: 'IFFCO DAP 6 bags, Urea 10 bags, Zinc Sulphate' },
  { id: 'kk-3', type: 'expense', category: 'Diesel & Tractor Tillage (जुताई)', amount: 18400, date: '2026-07-15', description: 'Rotavator + Laser Levelling for 8.5 acres' },
  { id: 'kk-4', type: 'expense', category: 'Irrigation & Electricity (सिंचाई)', amount: 8200, date: '2026-08-04', description: 'Tube-well electric charges and diesel pump run' },
  { id: 'kk-5', type: 'expense', category: 'Labour Charges (निराई-गुड़ाई)', amount: 19500, date: '2026-08-20', description: 'Weeding labor 10 workers for 3 days' },
  { id: 'kk-6', type: 'income', category: 'Intercrop Sale (अल्पकालिक फसल)', amount: 48000, date: '2026-09-15', description: 'Moong pulse intercrop harvested and sold at local mandi' }
];

export const MACHINERY_LISTINGS = [
  {
    id: 'mach-1',
    name: 'Mahindra 575 DI (45 HP Tractor with Laser Leveler)',
    ownerName: 'Gurpreet Singh',
    ownerPhone: '+91 98123 45678',
    location: 'Taraori, Karnal (8 km away)',
    hourlyRate: 750,
    perAcreRate: 1100,
    availableToday: true,
    rating: 4.8,
    reviewsCount: 34
  },
  {
    id: 'mach-2',
    name: 'Kubota Combine Harvester (धान व गेहूं कंबाइन हार्वेस्टर)',
    ownerName: 'Baldev Farm Machinery',
    ownerPhone: '+91 94160 12345',
    location: 'Nilokheri, Karnal (14 km away)',
    hourlyRate: 2200,
    perAcreRate: 1800,
    availableToday: true,
    rating: 4.9,
    reviewsCount: 62
  },
  {
    id: 'mach-3',
    name: 'Shaktiman Heavy Duty Rotavator (7 Feet)',
    ownerName: 'Rameshwar Dayal',
    ownerPhone: '+91 98965 99887',
    location: 'Indri Road, Karnal (11 km away)',
    hourlyRate: 600,
    perAcreRate: 850,
    availableToday: false,
    rating: 4.6,
    reviewsCount: 19
  }
];

export const LABOUR_LISTINGS = [
  {
    id: 'lab-1',
    leaderName: 'Mukesh Kumar Group (12 Workers)',
    specialty: 'Rapid Paddy & Wheat Harvesting, Bagging (कटाई व बोरियां भरना)',
    dailyWagePerWorker: 550,
    perAcreRate: 2800,
    location: 'Karnal Rural (6 km away)',
    phone: '+91 97280 44332',
    availableImmediate: true,
    experienceYears: 9
  },
  {
    id: 'lab-2',
    leaderName: 'Sohanlal Spray Squad (4 Certified Workers)',
    specialty: 'Precision Knapsack / Power Spraying with Full Safety Gear',
    dailyWagePerWorker: 650,
    perAcreRate: 350,
    location: 'Gharaunda, Karnal (16 km away)',
    phone: '+91 98135 66778',
    availableImmediate: true,
    experienceYears: 6
  }
];

export const GOVT_SCHEMES = [
  {
    id: 'sch-1',
    name: 'PM-KISAN (प्रधानमंत्री किसान सम्मान निधि)',
    benefit: '₹6,000 per year in 3 direct bank installments',
    eligibility: 'All small & marginal landholder farmer families with cultivable land in land records.',
    documents: ['Aadhaar Card', 'Land Khatauni / Jamabandi', 'Active Bank Account linked with NPCI'],
    officialPortal: 'https://pmkisan.gov.in',
    status: 'Active'
  },
  {
    id: 'sch-2',
    name: 'PMFBY (प्रधानमंत्री फसल बीमा योजना)',
    benefit: 'Comprehensive crop insurance against weather hazards at nominal 1.5% - 2% premium.',
    eligibility: 'All farmers growing notified crops in notified areas.',
    documents: ['Land Records', 'Sowing Certificate / Self-Declaration', 'Bank Passbook'],
    officialPortal: 'https://pmfby.gov.in',
    status: 'Enrollment Open'
  },
  {
    id: 'sch-3',
    name: 'SMAM Sub-Mission on Agricultural Mechanization',
    benefit: '40% to 50% direct subsidy on purchase of Tractors, Laser Levelers, and Harvesters.',
    eligibility: 'Individual farmers, FPOs, and Custom Hiring Centers (CHCs).',
    documents: ['Caste Certificate (if SC/ST)', 'Land Proof', 'Quotation from Authorized Dealer'],
    officialPortal: 'https://agrimachinery.nic.in',
    status: 'State Quota Active'
  },
  {
    id: 'sch-4',
    name: 'Kisan Credit Card (KCC) Crop Loan',
    benefit: 'Concessional crop loan up to ₹3,00,000 at effective 4% interest rate (with prompt repayment incentive).',
    eligibility: 'Owner cultivators, tenant farmers, oral lessees & sharecroppers.',
    documents: ['KCC Application Form', 'Land Records Record of Rights (RoR)', 'Identity Proof'],
    officialPortal: 'https://www.rbi.org.in',
    status: 'Instant Processing via Banks'
  }
];

export const FORUM_POSTS = [
  {
    id: 'post-1',
    author: 'Kuldeep Singh (करनाल, हरियाणा)',
    authorBadge: 'Master Farmer 🌾',
    cropTag: 'Wheat (गेहूं)',
    title: 'Rain forecast in next 48h - Should I harvest now with 14% moisture or wait?',
    body: 'Weather report shows 50mm heavy rain with 35km/h wind approaching. My HD-3086 wheat is almost 90% ready. If wind causes lodging, I will lose 30%. Can I harvest now and dry it on tarpaulin sheets?',
    likes: 42,
    replies: 16,
    hasVoiceNote: true,
    timeAgo: '2 hours ago'
  },
  {
    id: 'post-2',
    author: 'Devendra Patel (उज्जैन, मध्य प्रदेश)',
    authorBadge: 'Progressive Farmer ⭐',
    cropTag: 'Direct Seeded Rice (DSR)',
    title: 'Saved ₹4,500/acre in diesel and 35% water using DSR method this season!',
    body: 'Brothers, do not transplant paddy manually in flooded fields. DSR along with pre-emergence pendimethalin weed management gave me the exact same 26 quintals/acre yield with half the cost.',
    likes: 78,
    replies: 29,
    hasVoiceNote: false,
    timeAgo: '1 day ago'
  }
];

export const SUCCESS_STORIES = [
  {
    id: 'story-1',
    farmerName: 'Sardar Manjit Singh',
    location: 'Ludhiana, Punjab',
    title: 'How Manjit Avoided ₹3.2 Lakh Crop Loss Using ActionPlanner',
    summary: 'Received a 36-hour hailstorm alert on CropShield 360, mobilized local harvesters through Krishi Seva in 12 hours, and safely stored 600 quintals before the downpour hit.',
    audioDuration: '3 min 45 sec',
    audioTitle: 'Actionable Warning vs Belated Advisory'
  },
  {
    id: 'story-2',
    farmerName: 'Radha Devi & Village FPO',
    location: 'Gorakhpur, Uttar Pradesh',
    title: '14 Small Farmers Combined 750 Quintals for ITC Direct Purchase',
    summary: 'Instead of accepting ₹1,950/Q from local middlemen, the group pooled their harvest on CropShield Collective Selling and secured ₹2,340/Q directly with ITC Agri.',
    audioDuration: '4 min 20 sec',
    audioTitle: 'Collective Selling: Bargaining Power in Numbers'
  }
];

export const EMERGENCY_CONTACTS = [
  { name: 'Kisan Call Center (किसान कॉल सेंटर)', number: '1800-180-1551', type: 'Toll-Free 24x7 Agri Advisory', icon: 'Phone' },
  { name: 'National Disaster Helpline (NDRF)', number: '1078', type: 'Flood, Storm & Cyclone Rescue', icon: 'ShieldAlert' },
  { name: 'Snakebite & Poison Emergency', number: '1800-116-117', type: 'Anti-Venom & First Aid Guidance', icon: 'HeartPulse' },
  { name: 'Emergency Medical Ambulance', number: '108', type: 'State Emergency Medical Services', icon: 'Ambulance' },
  { name: 'Krishi Vigyan Kendra (KVK Karnal)', number: '+91 184 226 7380', type: 'District Agronomist & Scientist Desk', icon: 'Landmark' }
];
