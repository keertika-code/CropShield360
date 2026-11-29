import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

export const translations = {
  en: {
    appName: 'CropShield 360',
    tagline: 'Before the Storm. Beyond the Loss.',
    mission: 'AI-Powered Agricultural Climate Resilience, Preventive Protection & Demand-First Market Connection',
    nav: {
      myFarm: 'My Farm Cockpit',
      climateRisk: 'Climate Risk & Drone',
      diseaseScanner: 'AI Crop Doctor & Medicine',
      farmingGuide: 'Sowing to Harvest Roadmap',
      recoverLetGo: 'Recover or Let Go Engine',
      marketplace: 'Demand-First Marketplace',
      khetiKhata: 'Farm Ledger & Mandi',
      krishiSeva: 'Agri-Services & Loans',
      community: 'Farmer Chaupal & Stories',
      emergencySos: 'Emergency SOS',
      voiceAssistant: 'Voice Copilot',
      login: 'Farmer Login',
      profile: 'My Profile',
      logout: 'Logout'
    },
    auth: {
      title: 'Farmer Identity & Verification',
      subtitle: 'Secure Mobile & OTP Login for Farmers, Corporates and Agronomists',
      enterPhone: 'Enter 10-Digit Mobile Number',
      sendOtp: 'Send OTP Verification Code',
      enterOtp: 'Enter 6-Digit OTP',
      verifyOtp: 'Verify & Access Dashboard',
      resendOtp: 'Resend OTP',
      demoOtpHint: 'Demo OTP: Enter 123456 to login instantly',
      roleSelect: 'Select User Role:',
      roleFarmer: 'Agricultural Producer (Farmer)',
      roleCorporate: 'Corporate Buyer (FMCG / Processing)',
      roleExpert: 'Agronomist / Krishi Scientist',
      farmerDetails: 'Farmer Profile & Land Records',
      landHolding: 'Cultivated Landholding (Acres)',
      district: 'District & State',
      kccStatus: 'Kisan Credit Card Status',
      verifiedBadge: 'Aadhaar & Land Record KYC Verified'
    },
    today: {
      title: 'My Farm Cockpit — Today',
      subtitle: 'Real-time hazard warnings, prioritized actionable tasks, and active corporate buyer demand.',
      weatherAlert: 'Severe Weather Hazard Warning',
      severity: 'Severity Level',
      riskScore: 'Vulnerability Score',
      confidence: 'Model Confidence',
      actionWindow: 'Critical Action Window',
      whatToDoNow: 'Prioritized Immediate Actions (Before Deterioration)',
      completeAction: 'Mark Task Completed',
      completed: 'Completed',
      companiesLooking: 'Corporate Buyers Seeking Your Harvest',
      viewMatches: 'Inspect Matches & Negotiate',
      todayEarnings: 'Committed Corporate Sales Run-Rate',
      riskAvoidanceVal: 'Estimated Crop Value Protected from Ruin',
      quickShortcuts: 'Field Command Shortcuts'
    },
    disease: {
      title: 'AI Crop Doctor & Disease Diagnostics',
      subtitle: 'Upload field leaf photographs for instant multi-spectral disease detection and scientific chemical prescriptions.',
      uploadHeading: 'Upload Field Photograph for AI Diagnosis',
      uploadSub: 'Supports JPEG/PNG photos of diseased leaves, stems, or ears',
      sampleCases: 'Or Select a Documented Field Case Study:',
      scanningText: 'AI Deep Neural Network Scanning Pathogen Morphology...',
      diagnosedTitle: 'Diagnostic Assessment Report',
      pathogenName: 'Identified Pathogen / Pest:',
      severityLevel: 'Infection Severity:',
      confidenceScore: 'Diagnostic Confidence:',
      spreadRisk: 'Field Spread Hazard:',
      prescriptionTitle: 'Scientific Chemical Treatment Prescription',
      activeMolecule: 'Recommended Active Ingredient:',
      commercialBrands: 'Approved Trade Formulations:',
      dilutionDosage: 'Precise Dosage & Mixing Ratio:',
      applicationSchedule: 'Phased Application Timetable:',
      safetyTitle: 'Mandatory PPE & Application Safety Protocol',
      whatToWear: 'Protective Equipment Required:',
      whatToAvoid: 'Critical Prohibitions & Precautions:',
      ecoToxicity: 'Pollinator & Environmental Hazard:'
    },
    guide: {
      title: 'Complete Crop Cultivation Protocol: Sowing to Harvest',
      subtitle: 'Authoritative, stage-by-stage agronomic guide for maximum yield, scientific nutrition, and pest resilience.',
      selectCrop: 'Select Commodity Roadmap:',
      stageTimeline: 'Chronological Crop Lifecycle Timeline',
      stage: 'Stage',
      duration: 'Timeline (Days from Sowing)',
      operations: 'Essential Field Operations & Scientific Tasks',
      nutrition: 'Nutrient & Fertilizer Application Protocol',
      irrigation: 'Critical Water Management Schedule',
      protection: 'Preventive Spray & Pest Defense Calendar'
    },
    risk: {
      title: 'Hyperlocal Climate Risk & Drone Health',
      subtitle: 'Explainable AI combining satellite NDVI multispectral imagery, phenological vulnerability, and meteorological forecasts.',
      gaugeTitle: 'Field Vulnerability Index',
      droneTitle: 'Autonomous Drone Multispectral Survey',
      healthyZone: 'Vegetative Vigor Optimal (NDVI > 0.65)',
      stressedZone: 'Waterlogged / Mild Stress (NDVI 0.35 - 0.50)',
      damagedZone: 'High Risk / Severe Lodging (NDVI < 0.30)',
      dawaiAlertTitle: 'Meteorological Spray Safety Barometer',
      spraySafetyDesc: 'Prevent chemical drift and washout. Spray strictly when wind velocity < 12 km/h and rain gap > 4 hours.',
      checkSafetyBtn: 'Verify Spray Conditions'
    },
    recover: {
      title: 'Recover or Let Go — Agricultural Decision Engine',
      subtitle: 'Do not sink debt into ruined crops. Compare 3 data-driven economic pathways to preserve capital.',
      path1Title: 'Pathway 1: Intensive Recovery & Treatment',
      path1Desc: 'Invest in curative fungicides, foliar micronutrients, and ditch drainage to nurse crop through to harvest.',
      path2Title: 'Pathway 2: Immediate Salvage & Silage Sale',
      path2Desc: 'Liquidate green crop immediately for dairy cattle silage, fodder, or industrial biomass before fungal decay spreads.',
      path3Title: 'Pathway 3: Stop Further Investment (Cut Losses)',
      path3Desc: 'Cease further expenditure on chemical sprays and labor. Minimize net loss and prepare land for early upcoming season.',
      calcBtn: 'Run Economic Sensitivity Simulation',
      recommendedPath: 'Data-Driven AI Recommendation',
      salvageValue: 'Immediate Cash Realized',
      capitalSaved: 'Avoided Sunk Capital Loss'
    },
    market: {
      title: 'Demand-First Corporate Agricultural Marketplace',
      subtitle: 'Verified corporate buyers state their requirements first. CropShield 360 matches qualified farmers directly.',
      postRequirement: 'Publish Corporate Demand',
      myCrops: 'Your Registered Crop Supply',
      addCrop: 'Register Crop Parcel',
      matchScore: 'Explainable Match Score',
      whyMatch: 'Comprehensive Matching Criteria Breakdown',
      negotiate: 'Direct Offer & Negotiation Room',
      generateContract: 'Generate Digital Contract Farming Agreement PDF',
      groupSelling: 'Collective Group Supply Aggregation',
      groupSellingDesc: 'Combine partial farmer volumes to satisfy enterprise 1,000-quintal procurement contracts at premium pricing.',
      sellOrStore: 'Sell at Harvest vs Commercial Storage Analysis',
      logisticsCompare: 'Logistics Net Realization Comparison'
    },
    khata: {
      title: 'Digital Kheti Khata & Mandi Intelligence',
      subtitle: 'Audit farm input expenditures, track live APMC wholesale price trends, and calculate loan/insurance limits.',
      totalExpense: 'Cumulative Farm Expenses',
      totalIncome: 'Gross Produce Revenue',
      netProfit: 'Estimated Net Farm Profit',
      profitPerAcre: 'Net Profit Per Cultivated Acre',
      addEntry: 'Record Financial Transaction',
      mandiTrends: 'Live APMC Mandi Rates & 30-Day Trendline',
      loanEligibility: 'Kisan Credit Card (KCC) Limit Estimator',
      insuranceCalc: 'PMFBY Crop Insurance Premium & Claim Dossier'
    },
    seva: {
      title: 'Krishi Seva Kendra: Equipment, Labor & Climate Finance',
      subtitle: 'Rent precision machinery, book verified harvesting squads, access government subsidies, and monetize carbon credits.',
      machinery: 'Agricultural Equipment Sharing (Krishi Uber)',
      labour: 'Agricultural Labor Squad Exchange',
      govtSchemes: 'Voice Government Scheme Discovery',
      carbonCredits: 'Voluntary Carbon Credit Monetization',
      exportReadiness: 'Export Quality & Phytosanitary Scorer'
    },
    community: {
      title: 'Kisan Chaupal, Podcasts & Gamification',
      subtitle: 'Peer-to-peer agricultural forum, progressive farmer audio case studies, and Krishi Ratna sustainability leaderboard.',
      askCommunity: 'Post Query / Audio Note in Chaupal',
      podcasts: 'Audio Case Studies & Progressive Farmer Interviews',
      leaderboard: 'District Climate Resilience Leaderboard',
      points: 'Krishi Ratna Eco-Points'
    }
  },
  hi: {
    appName: 'क्रॉपशील्ड 360',
    tagline: 'तूफान से पहले सुरक्षा। नुकसान के बाद सहारा।',
    mission: 'एआई-संचालित कृषि जलवायु सुरक्षा, समयपूर्व रोकथाम एवं मांग-आधारित कॉर्पोरेट बाज़ार समाधान',
    nav: {
      myFarm: 'मेरा खेत कॉकपिट',
      climateRisk: 'मौसम जोखिम व ड्रोन',
      diseaseScanner: 'फसल डॉक्टर व दवा परामर्श',
      farmingGuide: 'बुवाई से कटाई तक संपूर्ण विधि',
      recoverLetGo: 'बचाएं या छोड़ें (आर्थिक निर्णय)',
      marketplace: 'मांग-आधारित कॉर्पोरेट बाज़ार',
      khetiKhata: 'डिजिटल खाता व मंडी भाव',
      krishiSeva: 'कृषि सेवा, मशीनरी व ऋण',
      community: 'किसान चौपाल व पॉडकास्ट',
      emergencySos: 'आपातकालीन सहायता (SOS)',
      voiceAssistant: 'वॉयस कोपायलट',
      login: 'किसान लॉगिन',
      profile: 'मेरी प्रोफाइल',
      logout: 'लॉगआउट'
    },
    auth: {
      title: 'किसान पहचान एवं सत्यापन प्रणाली',
      subtitle: 'किसानों, कॉर्पोरेट खरीदारों एवं कृषि वैज्ञानिकों हेतु सुरक्षित मोबाइल ओटीपी लॉगिन',
      enterPhone: '10 अंकों का मोबाइल नंबर दर्ज करें',
      sendOtp: 'ओटीपी सत्यापन कोड भेजें',
      enterOtp: '6 अंकों का ओटीपी दर्ज करें',
      verifyOtp: 'सत्यापित करें और डैशबोर्ड खोलें',
      resendOtp: 'पुनः ओटीपी भेजें',
      demoOtpHint: 'डेमो ओटीपी: तुरंत लॉगिन करने हेतु 123456 दर्ज करें',
      roleSelect: 'उपयोगकर्ता वर्ग चुनें:',
      roleFarmer: 'कृषक / उत्पादक (किसान)',
      roleCorporate: 'कॉर्पोरेट खरीदार (खाद्य प्रसंस्करण कंपनी)',
      roleExpert: 'कृषि वैज्ञानिक / विशेषज्ञ',
      farmerDetails: 'किसान विवरण एवं भूमि अभिलेख',
      landHolding: 'कृषि भूमि का रकबा (एकड़)',
      district: 'जिला एवं राज्य',
      kccStatus: 'किसान क्रेडिट कार्ड स्थिति',
      verifiedBadge: 'आधार व भूलेख (जमाबंदी) द्वारा सत्यापित'
    },
    today: {
      title: 'मेरा खेत कॉकपिट — आज की स्थिति',
      subtitle: 'मौसम का गंभीर अलर्ट, तुरंत करने योग्य प्राथमिकता वाले कदम, और आपके लिए सक्रिय खरीदार कंपनियों की मांग।',
      weatherAlert: 'मौसम का गंभीर जोखिम अलर्ट',
      severity: 'गंभीरता स्तर',
      riskScore: 'संवेदनशीलता स्कोर',
      confidence: 'मॉडल की सटीकता',
      actionWindow: 'कार्य करने की समय सीमा',
      whatToDoNow: 'प्राथमिकता अनुसार तुरंत करने योग्य कार्य',
      completeAction: 'कार्य पूर्ण चिह्नित करें',
      completed: 'पूर्ण हुआ',
      companiesLooking: 'कंपनियों को आपकी फसल की आवश्यकता है',
      viewMatches: 'सौदा देखें व बातचीत करें',
      todayEarnings: 'अनुबंधित शुद्ध कॉर्पोरेट बिक्री',
      riskAvoidanceVal: 'नुकसान से सुरक्षित की गई फसल का मूल्य',
      quickShortcuts: 'खेत कमांड शॉर्टकट'
    },
    disease: {
      title: 'एआई फसल डॉक्टर एवं रोग निदान केंद्र',
      subtitle: 'खेत की पत्ती या पौधे की फोटो अपलोड करें और तुरंत सटीक रोग पहचान, अनुमोदित दवा व सुरक्षा विधि पाएं।',
      uploadHeading: 'रोग निदान हेतु खेत की तस्वीर अपलोड करें',
      uploadSub: 'पत्ती, तने या बालियों की स्पष्ट फोटो (JPEG/PNG) स्वीकार्य है',
      sampleCases: 'अथवा नीचे दिए गए प्रमाणित रोग उदाहरणों में से चुनें:',
      scanningText: 'एआई डीप न्यूरल नेटवर्क रोग के लक्षणों का विश्लेषण कर रहा है...',
      diagnosedTitle: 'विस्तृत रोग परीक्षण रिपोर्ट',
      pathogenName: 'पहचाना गया रोग / कीट:',
      severityLevel: 'संक्रमण की गंभीरता:',
      confidenceScore: 'निदान की सटीकता:',
      spreadRisk: 'खेत में फैलने का जोखिम:',
      prescriptionTitle: 'वैज्ञानिक रासायनिक उपचार एवं दवा की मात्रा',
      activeMolecule: 'अनुशंसित तकनीकी रसायन (Active Ingredient):',
      commercialBrands: 'बाज़ार में उपलब्ध प्रमुख ब्रांड:',
      dilutionDosage: 'प्रति एकड़ सही मात्रा व घोलने की विधि:',
      applicationSchedule: 'चरणबद्ध छिड़काव समय सारणी:',
      safetyTitle: 'सुरक्षा उपकरण (PPE) एवं छिड़काव सावधानियां',
      whatToWear: 'छिड़काव करते समय क्या पहनना अनिवार्य है:',
      whatToAvoid: 'क्या भूलकर भी न करें (सख्त निषेध):',
      ecoToxicity: 'मधुमक्खी, पशु एवं पर्यावरण सुरक्षा चेतावनी:'
    },
    guide: {
      title: 'बुवाई से कटाई तक संपूर्ण वैज्ञानिक कृषि विधि',
      subtitle: 'फसल की अधिकतम पैदावार, संतुलित पोषण, जल प्रबंधन एवं कीट रोकथाम का चरणबद्ध प्रामाणिक कैलेंडर।',
      selectCrop: 'फसल का चयन करें:',
      stageTimeline: 'फसल विकास की चरणबद्ध समय-सारणी',
      stage: 'चरण',
      duration: 'अवधि (बुवाई के बाद के दिन)',
      operations: 'खेत की मुख्य गतिविधियां व वैज्ञानिक कार्य',
      nutrition: 'उर्वरक एवं पोषण प्रबंधन (खाद की मात्रा)',
      irrigation: 'क्रांतिक सिंचाई प्रबंधन समय',
      protection: 'कीट एवं रोग रोकथाम स्प्रे कैलेंडर'
    },
    risk: {
      title: 'अति-स्थानीय मौसम जोखिम व ड्रोन स्वास्थ्य',
      subtitle: 'सैटेलाइट एनडीवीआई इमेजरी, फसल अवस्था की संवेदनशीलता और मौसम विभाग के आंकड़ों का पारदर्शी विश्लेषण।',
      gaugeTitle: 'खेत जोखिम संवेदनशीलता सूचकांक',
      droneTitle: 'ऑटोनॉमस ड्रोन मल्टीस्पेक्ट्रल सर्वेक्षण',
      healthyZone: 'उत्कृष्ट स्वस्थ फसल (NDVI > 0.65)',
      stressedZone: 'जलभराव / तनावग्रस्त फसल (NDVI 0.35 - 0.50)',
      damagedZone: 'अत्यधिक क्षतिग्रस्त / गिरी हुई फसल (NDVI < 0.30)',
      dawaiAlertTitle: 'मौसम-आधारित दवा छिड़काव सुरक्षा बैरोमीटर',
      spraySafetyDesc: 'दवा के बहने व बारिश में धुलने से बचें। हवा की गति 12 किमी/घंटा से कम और 4 घंटे बारिश न होने पर ही छिड़कें।',
      checkSafetyBtn: 'दवा छिड़काव अनुकूलता जांचें'
    },
    recover: {
      title: 'बचाएं या छोड़ें (Recover or Let Go) — आर्थिक निर्णय इंजन',
      subtitle: 'खराब फसल में और पैसा मत फंसाएं। अपनी गाढ़ी कमाई बचाने हेतु 3 डेटा-आधारित आर्थिक रास्तों की तुलना करें।',
      path1Title: 'रास्ता 1: उपचार करें और फसल कटाई तक बचाएं',
      path1Desc: 'फफूंदनाशक, सूक्ष्म पोषक तत्व और जल निकासी में निवेश करके फसल को कटाई तक संभालें।',
      path2Title: 'रास्ता 2: तुरंत चारा/बायोमास उद्योग को बेचें',
      path2Desc: 'फंगस फैलने से पहले डेयरी साइलेज, पशु चारा या बायोमास ऊर्जा संयंत्र को तुरंत बेचकर नकदी निकालें।',
      path3Title: 'रास्ता 3: आगे का खर्च तुरंत रोकें (Stop Loss)',
      path3Desc: 'दवा और मजदूरी का व्यर्थ खर्च रोकें। नुकसान को यहीं सीमित करें और अगली फसल हेतु खेत तैयार करें।',
      calcBtn: 'आर्थिक संवेदनशीलता सिमुलेशन चलाएं',
      recommendedPath: 'डेटा-आधारित एआई सिफारिश',
      salvageValue: 'तुरंत प्राप्त नकद राशि',
      capitalSaved: 'व्यर्थ खर्च होने से बचाया गया धन'
    },
    market: {
      title: 'मांग-आधारित कॉर्पोरेट कृषि बाज़ार',
      subtitle: 'सत्यापित कंपनियां अपनी मांग पहले दर्ज करती हैं। क्रॉपशील्ड 360 सही किसानों को सीधे जोड़ता है।',
      postRequirement: 'कंपनी की मांग दर्ज करें',
      myCrops: 'आपकी पंजीकृत फसल आपूर्ति',
      addCrop: 'खेत की फसल पंजीकृत करें',
      matchScore: 'पारदर्शी एआई मैच स्कोर',
      whyMatch: 'किसान-कंपनी उपयुक्तता के प्रमुख आधार',
      negotiate: 'सीधी बातचीत एवं मूल्य प्रस्ताव कक्ष',
      generateContract: 'डिजिटल कानूनी अनुबंध (PDF) बनाएं',
      groupSelling: 'सामूहिक बिक्री (ग्रुप सेलिंग पूल)',
      groupSellingDesc: 'पड़ोसी किसानों के साथ फसल मिलाकर बड़ी कंपनियों के 1,000 क्विंटल तक के ऑर्डर पूरे करें और थोक भाव पाएं।',
      sellOrStore: 'अभी बेचें बनाम गोदाम में सुरक्षित रखने का विश्लेषण',
      logisticsCompare: 'भाड़ा काटकर शुद्ध लाभ की तुलना'
    },
    khata: {
      title: 'डिजिटल खेती खाता व मंडी भाव विश्लेषण',
      subtitle: 'खेती के हर खर्च का हिसाब रखें, मंडियों के लाइव भाव ट्रैक करें और लोन व बीमा सीमा जानें।',
      totalExpense: 'कुल संचित खेती खर्च',
      totalIncome: 'कुल फसल बिक्री आय',
      netProfit: 'अनुमानित शुद्ध खेत मुनाफा',
      profitPerAcre: 'प्रति एकड़ शुद्ध मुनाफा',
      addEntry: 'वित्तीय लेन-देन दर्ज करें',
      mandiTrends: 'लाइव एपीएमसी मंडी भाव व 30-दिवसीय ट्रेंड',
      loanEligibility: 'किसान क्रेडिट कार्ड (KCC) लोन लिमिट अनुमान',
      insuranceCalc: 'प्रधानमंत्री फसल बीमा (PMFBY) प्रीमियम व क्लेम डॉसियर'
    },
    seva: {
      title: 'कृषि सेवा केंद्र: मशीनरी, श्रम एवं वित्तीय सेवाएं',
      subtitle: 'आधुनिक कृषि यंत्र किराए पर लें, कुशल मजदूर बुलाएं, सरकारी अनुदान पाएं और कार्बन क्रेडिट कमाएं।',
      machinery: 'कृषि यंत्र व ट्रैक्टर शेयरिंग (कृषि उबर)',
      labour: 'कृषि मजदूर बुकिंग केंद्र',
      govtSchemes: 'आवाज़ आधारित सरकारी योजना खोज',
      carbonCredits: 'स्वैच्छिक कृषि कार्बन क्रेडिट मुद्रीकरण',
      exportReadiness: 'निर्यात गुणवत्ता एवं पादप स्वच्छता स्कोर'
    },
    community: {
      title: 'किसान चौपाल, ऑडियो पॉडकास्ट व सम्मान',
      subtitle: 'किसानों की आपसी चर्चा, प्रगतिशील कृषकों की प्रेरक कहानियां एवं कृषि रत्न लीडरबोर्ड।',
      askCommunity: 'चौपाल में प्रश्न अथवा वॉइस नोट साझा करें',
      podcasts: 'ऑडियो केस स्टडीज एवं कृषक साक्षात्कार',
      leaderboard: 'जिला जलवायु लचीलापन लीडरबोर्ड',
      points: 'कृषि रत्न पर्यावरण अंक'
    }
  }
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('cs360_lang');
    return saved || 'en'; // Default to pure English as requested
  });

  const setLang = (newLang) => {
    setLangState(newLang);
    localStorage.setItem('cs360_lang', newLang);
  };

  const t = translations[lang] || translations.en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
