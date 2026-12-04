/**
 * Wander & Heritage — Shared Retrieval & Bilingual Rule-Based AI Engine
 * Used by the Express/Node backend (server.js) for grounded DB retrieval,
 * rule-based fallback when no AI key is configured, and structured JSON validation.
 * Zero invented prices, guides, or destinations — strictly bound to project records.
 */

import { DESTINATIONS, TOURISM_SECTORS, searchDestinations, getDestinationById } from '../data/destinations.js';
import { GUIDES, getGuidesForPlace } from '../data/guides.js';
import { HOTELS, getHotelsForPlace } from '../data/hotels.js';

export const DIVISION_CENTRES = {
  Dhaka: [23.8103, 90.4125],
  Chattogram: [22.3569, 91.7832],
  Rajshahi: [24.3745, 88.6042],
  Khulna: [22.8456, 89.5403],
  Barishal: [22.7010, 90.3535],
  Sylhet: [24.8949, 91.8687],
  Rangpur: [25.7439, 89.2752],
  Mymensingh: [24.7471, 90.4203]
};

export const VALID_DIVISIONS = Object.keys(DIVISION_CENTRES);

const DIVISION_BN = {
  Dhaka: 'ঢাকা',
  Chattogram: 'চট্টগ্রাম',
  Rajshahi: 'রাজশাহী',
  Khulna: 'খুলনা',
  Barishal: 'বরিশাল',
  Sylhet: 'সিলেট',
  Rangpur: 'রংপুর',
  Mymensingh: 'ময়মনসিংহ'
};

export function haversineKm([lat1, lon1], [lat2, lon2]) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function divLabel(div, lang) {
  return lang === 'bn' ? (DIVISION_BN[div] || div) : div;
}

// =========================================================
// TRIP SUGGESTION VALIDATION, FILTERING & RULE-BASED ENGINE
// =========================================================

const CATEGORY_MATCHERS = {
  'all': () => true,
  'historical-heritage': (d) => d.sector === 'historical-heritage',
  'archaeological': (d) =>
    d.subcategory === 'Archaeological Sites' ||
    (d.searchKeywords || []).some((k) => /archaeolog|ruins|vihara|pala|ancient/i.test(k)),
  'natural-attractions': (d) => d.sector === 'sea-coastal' || d.sector === 'hill-nature',
  'cultural-heritage': (d) =>
    d.sector === 'historical-heritage' ||
    ['Tea Estates & Rainforests', 'Cloud Valleys & Hills'].includes(d.subcategory),
  'religious-heritage': (d) =>
    ['Mosques', 'Temples', 'Shrines & Memorials'].includes(d.subcategory) ||
    (d.searchKeywords || []).some((k) => /mosque|temple|shrine|buddhist/i.test(k))
};

const INTEREST_KEYWORDS = {
  'historical-architecture': ['palace', 'fort', 'mosque', 'temple', 'colonial', 'mughal', 'brick', 'terracotta', 'architecture', 'mansions'],
  'museums': ['museum', 'folk art', 'archaeological', 'manzil', 'palace', 'monastery', 'tajhat', 'mainamati'],
  'photography': ['sunset', 'sunrise', 'clouds', 'coral', 'terracotta', 'beach', 'valley', 'photography', 'palace', 'temple'],
  'nature': ['beach', 'coral', 'hill', 'cloud', 'forest', 'haor', 'swamp', 'tea', 'island', 'mangrove', 'waterfall', 'wildlife'],
  'local-culture': ['tribal', 'indigenous', 'folk', 'village', 'jamdani', 'manipuri', 'rakhine', 'tea', 'market', 'shrine'],
  'family-friendly': ['beach', 'museum', 'palace', 'tea', 'park', 'boat', 'island'],
  'adventure': ['trek', 'hill', 'hiking', 'kayak', 'snorkeling', 'scuba', 'diving', 'jungle', 'mangrove', 'peak']
};

const INTEREST_LABELS_BN = {
  'historical-architecture': 'ঐতিহাসিক স্থাপত্য',
  'museums': 'জাদুঘর',
  'photography': 'ফটোগ্রাফি',
  'nature': 'প্রকৃতি',
  'local-culture': 'স্থানীয় সংস্কৃতি',
  'family-friendly': 'পারিবারিক ভ্রমণ',
  'adventure': 'অ্যাডভেঞ্চার'
};

const INTEREST_LABELS_EN = {
  'historical-architecture': 'historical architecture',
  'museums': 'museums',
  'photography': 'photography',
  'nature': 'nature',
  'local-culture': 'local culture',
  'family-friendly': 'family-friendly stops',
  'adventure': 'adventure'
};

export function validateSuggestionInput(raw = {}) {
  const errors = {};
  const startDivision = String(raw.startDivision || '').trim();
  if (!VALID_DIVISIONS.includes(startDivision)) {
    errors.startDivision = 'Invalid starting division';
  }

  const budget = Number(raw.budget);
  if (!Number.isFinite(budget) || budget < 500) {
    errors.budget = 'Budget must be at least 500 BDT';
  }

  const days = Number(raw.days);
  if (!Number.isInteger(days) || days < 1 || days > 14) {
    errors.days = 'Duration must be an integer between 1 and 14 days';
  }

  const visitors = Number(raw.visitors);
  if (!Number.isInteger(visitors) || visitors < 1 || visitors > 50) {
    errors.visitors = 'Visitors must be an integer between 1 and 50';
  }

  const category = String(raw.category || 'all').trim();
  const validCats = Object.keys(CATEGORY_MATCHERS);
  const safeCategory = validCats.includes(category) ? category : 'all';

  const preferredDivision = String(raw.preferredDivision || '').trim();
  const safePreferredDivision = VALID_DIVISIONS.includes(preferredDivision) ? preferredDivision : '';

  const interests = Array.isArray(raw.interests)
    ? raw.interests.filter((i) => Object.prototype.hasOwnProperty.call(INTEREST_KEYWORDS, i))
    : [];

  const travelStyle = ['balanced', 'relaxed', 'heritage-deep', 'adventure', 'family'].includes(raw.travelStyle)
    ? raw.travelStyle
    : 'balanced';

  const budgetFriendlyStay = Boolean(raw.budgetFriendlyStay);
  const language = raw.language === 'bn' ? 'bn' : 'en';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    clean: {
      startDivision: VALID_DIVISIONS.includes(startDivision) ? startDivision : 'Dhaka',
      budget: Number.isFinite(budget) ? Math.round(budget) : 10000,
      days: Number.isInteger(days) ? Math.max(1, Math.min(14, days)) : 3,
      visitors: Number.isInteger(visitors) ? Math.max(1, Math.min(50, visitors)) : 2,
      category: safeCategory,
      interests,
      preferredDivision: safePreferredDivision,
      travelStyle,
      budgetFriendlyStay,
      language
    }
  };
}

/**
 * Compute transparent planning estimate ONLY from real database records
 * (nearby HOTELS minPrice & local GUIDES feePerDay). Never invents rates.
 */
export function computeDestinationEstimate(dest, days = 1, visitors = 2, budgetFriendlyStay = false) {
  const stays = getHotelsForPlace(dest.id);
  const guides = getGuidesForPlace(dest.id);

  const stayMinPrices = stays.map((h) => Number(h.minPrice)).filter((n) => Number.isFinite(n) && n > 0);
  const guideFees = guides.map((g) => Number(g.feePerDay)).filter((n) => Number.isFinite(n) && n > 0);

  if (stayMinPrices.length === 0 && guideFees.length === 0) {
    return {
      costAvailable: false,
      estimatedCost: null,
      breakdown: null,
      staysCount: stays.length,
      guidesCount: guides.length
    };
  }

  const nights = Math.max(0, days - 1);
  const rooms = Math.max(1, Math.ceil(visitors / 2));

  // Use cheapest verified sample stay when budgetFriendlyStay is preferred, else median/min
  const sortedStays = [...stayMinPrices].sort((a, b) => a - b);
  const chosenNightRate = sortedStays.length
    ? (budgetFriendlyStay ? sortedStays[0] : sortedStays[Math.min(1, sortedStays.length - 1)])
    : null;

  const chosenGuideDaily = guideFees.length ? Math.min(...guideFees) : null;

  const lodgingCost = chosenNightRate !== null ? chosenNightRate * rooms * nights : 0;
  const guideCost = chosenGuideDaily !== null ? chosenGuideDaily * days : 0;
  const totalReliable = lodgingCost + guideCost;

  return {
    costAvailable: totalReliable > 0 || (nights === 0 && chosenGuideDaily !== null),
    estimatedCost: totalReliable > 0 ? totalReliable : null,
    breakdown: {
      roomRatePerNight: chosenNightRate,
      rooms,
      nights,
      lodgingCost,
      guideFeePerDay: chosenGuideDaily,
      guideCost,
      note: 'Includes verified listed stay/guide base rates only; intercity transport, meals, and entry fees vary locally.'
    },
    staysCount: stays.length,
    guidesCount: guides.length
  };
}

export function buildCandidatePool(input) {
  const catFn = CATEGORY_MATCHERS[input.category] || CATEGORY_MATCHERS.all;
  const origin = DIVISION_CENTRES[input.startDivision] || DIVISION_CENTRES.Dhaka;

  let pool = DESTINATIONS.filter((d) => catFn(d));
  if (input.preferredDivision) {
    pool = pool.filter((d) => d.division.toLowerCase() === input.preferredDivision.toLowerCase());
  }

  // Score every matching destination transparently
  const scored = pool.map((dest) => {
    let score = 0;
    const matchedReasonsEn = [];
    const matchedReasonsBn = [];

    if (input.category !== 'all') {
      score += 3;
      matchedReasonsEn.push(`matches your ${input.category.replace('-', ' ')} preference`);
      matchedReasonsBn.push(`আপনার পছন্দের বিভাগের সাথে মানানসই`);
    }

    const haystack = [
      dest.name,
      dest.subcategory,
      dest.summary,
      dest.description,
      ...(dest.activities || []),
      ...(dest.attractions || []),
      ...(dest.searchKeywords || [])
    ]
      .join(' ')
      .toLowerCase();

    const matchedInterests = (input.interests || []).filter((intKey) =>
      (INTEREST_KEYWORDS[intKey] || []).some((kw) => haystack.includes(kw))
    );

    if (matchedInterests.length > 0) {
      score += matchedInterests.length * 2.5;
      const enNames = matchedInterests.map((k) => INTEREST_LABELS_EN[k] || k).join(', ');
      const bnNames = matchedInterests.map((k) => INTEREST_LABELS_BN[k] || k).join(', ');
      matchedReasonsEn.push(`aligns with your interest in ${enNames}`);
      matchedReasonsBn.push(`আপনার পছন্দের ${bnNames}-এর সাথে সামঞ্জস্যপূর্ণ`);
    }

    // Travel style weighting
    if (input.travelStyle === 'heritage-deep' && dest.sector === 'historical-heritage') score += 2;
    if (input.travelStyle === 'adventure' && /trek|peak|mangrove|coral|hill|swamp/i.test(haystack)) score += 2;
    if (input.travelStyle === 'relaxed' && /beach|tea|haor|cloud|garden/i.test(haystack)) score += 2;
    if (input.travelStyle === 'family' && dest.sector !== 'hill-nature' || dest.id === 'srimangal-tea') score += 1;

    // Proximity to starting division
    const km = haversineKm(origin, [dest.lat, dest.lng]);
    if (dest.division === input.startDivision) {
      score += 2.5;
      matchedReasonsEn.push(`located directly in ${dest.division} Division for easy travel from ${input.startDivision}`);
      matchedReasonsBn.push(`${divLabel(dest.division, 'bn')} বিভাগেই অবস্থিত হওয়ায় যাতায়াত সহজ`);
    } else if (input.days <= 2 && km <= 160) {
      score += 2;
      matchedReasonsEn.push(`well suited for a short ${input.days}-day trip from ${input.startDivision}`);
      matchedReasonsBn.push(`${input.days} দিনের সংক্ষিপ্ত ভ্রমণের জন্য উপযোগী`);
    } else if (input.days >= 3) {
      score += Math.max(0, 1.5 - km / 300);
    } else {
      score -= Math.min(2, km / 200);
    }

    // Budget friendliness check using verified tier + real stays
    const stays = getHotelsForPlace(dest.id);
    const minStayPrice = stays.length ? Math.min(...stays.map((s) => s.minPrice)) : null;
    if (input.budgetFriendlyStay || input.budget < 8000 * input.visitors) {
      if (dest.budgetTier === 'Budget') {
        score += 2;
        matchedReasonsEn.push('fits budget-friendly travel planning');
        matchedReasonsBn.push('সাশ্রয়ী ভ্রমণ পরিকল্পনার উপযোগী');
      } else if (dest.budgetTier === 'Luxury' && input.budget < 12000) {
        score -= 2;
      }
      if (minStayPrice && minStayPrice <= 4000) {
        score += 1.5;
      }
    }

    if (dest.verified) score += 0.5;

    return { dest, score, km, matchedInterests, matchedReasonsEn, matchedReasonsBn };
  });

  // If user requested strict interests and budget filter made pool too tight, keep filtered pool ordered by score
  scored.sort((a, b) => b.score - a.score);
  return scored;
}

export function generateRuleBasedSuggestions(input) {
  const scored = buildCandidatePool(input);
  if (scored.length === 0) {
    return {
      recommendations: [],
      itinerary: [],
      mode: 'rule'
    };
  }

  // Pick up to min(6, max(3, days)) destinations depending on available candidates
  const desiredCount = Math.min(scored.length, Math.max(3, Math.min(6, input.days + 1)));
  const selected = scored.slice(0, desiredCount);
  const lang = input.language || 'en';

  const recommendations = selected.map((item, idx) => {
    const d = item.dest;
    const suggestedDays = input.days <= 2
      ? 1
      : idx === 0 && input.days >= 4
        ? 2
        : 1;

    const est = computeDestinationEstimate(d, suggestedDays, input.visitors, input.budgetFriendlyStay);

    const reasonEn = item.matchedReasonsEn.length
      ? `Recommended because it ${item.matchedReasonsEn.slice(0, 2).join(' and ')}.`
      : `A verified destination in ${d.district}, ${d.division} Division matching your trip window.`;

    const reasonBn = item.matchedReasonsBn.length
      ? `সুপারিশকৃত কারণ এটি ${item.matchedReasonsBn.slice(0, 2).join(' এবং ')}।`
      : `${d.district} জেলায় অবস্থিত একটি যাচাইকৃত গন্তব্য যা আপনার ভ্রমণের সাথে সামঞ্জস্যপূর্ণ।`;

    return {
      id: d.id,
      name: d.name,
      nameBn: d.nameBn || d.name,
      division: d.division,
      district: d.district,
      sector: d.sector,
      sectorTitle: d.sectorTitle,
      subcategory: d.subcategory,
      summary: d.summary,
      howToReach: d.howToReach,
      bestTime: d.bestTime,
      entryFee: d.entryFee || null,
      budgetTier: d.budgetTier,
      image: (d.images && d.images[0] && d.images[0].src) ? d.images[0].src : null,
      reason: lang === 'bn' ? reasonBn : reasonEn,
      suggestedDays,
      costAvailable: est.costAvailable,
      estimatedCost: est.estimatedCost,
      costBreakdown: est.breakdown,
      staysCount: est.staysCount,
      guidesCount: est.guidesCount,
      mode: 'rule'
    };
  });

  const itinerary = buildDayByDayItinerary(recommendations, input);
  return { recommendations, itinerary, mode: 'rule' };
}

export function buildDayByDayItinerary(recommendations, input) {
  const lang = input.language || 'en';
  const totalDays = input.days;
  if (!recommendations.length) return [];

  const itinerary = [];
  for (let dayNum = 1; dayNum <= totalDays; dayNum++) {
    // Distribute recommended sites cleanly across days
    const stopsForDay = [];
    const perDay = Math.max(1, Math.ceil(recommendations.length / totalDays));
    const startIdx = ((dayNum - 1) * perDay) % recommendations.length;

    for (let k = 0; k < Math.min(2, perDay); k++) {
      const candidate = recommendations[(startIdx + k) % recommendations.length];
      if (!stopsForDay.some((s) => s.id === candidate.id)) {
        stopsForDay.push(candidate);
      }
    }

    const firstDiv = stopsForDay[0]?.division || input.startDivision;
    const dayTitle = lang === 'bn'
      ? `দিন ${dayNum}: ${divLabel(firstDiv, 'bn')} অঞ্চল ভ্রমণ`
      : `Day ${dayNum}: Exploring ${firstDiv} Region`;

    itinerary.push({
      day: dayNum,
      title: dayTitle,
      stops: stopsForDay.map((stop) => {
        const dest = getDestinationById(stop.id) || stop;
        return {
          id: stop.id,
          name: stop.name,
          nameBn: stop.nameBn || stop.name,
          district: stop.district,
          division: stop.division,
          shortDesc: stop.summary,
          travelGuidance: dest.howToReach || (lang === 'bn' ? 'স্থানীয় যাতায়াত তথ্য যাচাই করুন।' : 'Check local transport guidance.'),
          estimatedCost: stop.costAvailable ? stop.estimatedCost : null,
          costAvailable: stop.costAvailable
        };
      })
    });
  }

  return itinerary;
}

// =========================================================
// GROUNDED DATABASE RETRIEVAL & RULE-BASED CHATBOT FALLBACK
// =========================================================

const OUT_OF_SCOPE_PATTERNS = [
  /write\s+(me\s+)?(a\s+)?(python|javascript|java|c\+\+|html|sql|code|essay|poem)/i,
  /\b(bitcoin|crypto|stock\s*market|forex|homework|calculus|algebra|celebrity|marvel|fifa|cricket\s*score)\b/i,
  /\b(weather\s*in\s*(london|paris|tokyo|new\s*york)|paris|london|tokyo|dubai|thailand|bali|maldives)\b/i
];

export function retrieveContextForQuery(rawQuery) {
  const q = String(rawQuery || '').toLowerCase().trim();
  const matchedDestinations = [];
  const matchedHotels = [];
  const matchedGuides = [];

  for (const dest of DESTINATIONS) {
    const hit =
      q.includes(dest.name.toLowerCase()) ||
      (dest.slug && q.includes(dest.slug.replace(/-/g, ' '))) ||
      (dest.id && q.includes(dest.id.replace(/-/g, ' '))) ||
      (dest.nameBn && q.includes(dest.nameBn)) ||
      q.includes(dest.district.toLowerCase());
    if (hit) matchedDestinations.push(dest);
  }

  if (matchedDestinations.length === 0) {
    if (/sea|beach|coastal|island|সমুদ্র|সৈকত|উপকূল|দ্বীপ/i.test(q)) {
      matchedDestinations.push(...searchDestinations({ sector: 'sea-coastal' }).slice(0, 4));
    } else if (/hill|nature|mountain|tea|haor|swamp|forest|পাহাড়|সাজেক|চা|হাওর|বন/i.test(q)) {
      matchedDestinations.push(...searchDestinations({ sector: 'hill-nature' }).slice(0, 4));
    } else if (/heritage|historic|mosque|temple|fort|palace|archaeolog|unesco|ঐতিহ্য|মসজিদ|মন্দির|দুর্গ|প্রাসাদ|আহসান|লালবাগ|পাহাড়পুর/i.test(q)) {
      matchedDestinations.push(...searchDestinations({ sector: 'historical-heritage' }).slice(0, 4));
    } else {
      matchedDestinations.push(...searchDestinations({ query: q }).slice(0, 4));
    }
  }

  for (const d of matchedDestinations.slice(0, 3)) {
    for (const h of getHotelsForPlace(d.id)) {
      if (!matchedHotels.some((x) => x.id === h.id)) matchedHotels.push(h);
    }
    for (const g of getGuidesForPlace(d.id)) {
      if (!matchedGuides.some((x) => x.id === g.id)) matchedGuides.push(g);
    }
  }

  // If query specifically asks about hotels or guides without naming a place, include top verified entries
  if (/hotel|stay|resort|রিসোর্ট|হোটেল|থাকা/i.test(q) && matchedHotels.length === 0) {
    matchedHotels.push(...HOTELS.slice(0, 4));
  }
  if (/guide|গাইড/i.test(q) && matchedGuides.length === 0) {
    matchedGuides.push(...GUIDES.slice(0, 4));
  }

  return {
    destinations: matchedDestinations.slice(0, 5),
    hotels: matchedHotels.slice(0, 4),
    guides: matchedGuides.slice(0, 4)
  };
}

const GREETING_HELLO_RE = /^(hi|hello|hey|salam|assalamu\s*alaikum|good\s*(morning|afternoon|evening)|howdy|yo|how\s*are\s*you|what's\s*up|হ্যালো|হাই|সালাম|আসসালামু\s*আলাইকুম|কেমন\s*আছেন|শুভ\s*(সকাল|বিকাল|সন্ধ্যা))([\s,!.?।]+(there|friend|assistant|how\s*are\s*you|কেমন\s*আছেন))?[\s!.,?।]*$/i;
const GREETING_THANKS_RE = /^(thanks|thank\s*you|thx|tysm|dhonnobad|ধন্যবাদ|অনেক\s*ধন্যবাদ)([\s,!.?।]+(so\s*much|a\s*lot|assistant))?[\s!.,?।]*$/i;
const GREETING_BYE_RE = /^(bye|goodbye|see\s*you|take\s*care|khoda\s*hafez|allah\s*hafez|বিদায়|খোদা\s*হাফেজ|আল্লাহ\s*হাফেজ)([\s,!.?।]+(bye|soon))?[\s!.,?।]*$/i;
const GREETING_WHO_RE = /^(who\s*are\s*you|what\s*are\s*you|what\s*can\s*you\s*do|help|তুমি\s*কে|আপনি\s*কে|আপনি\s*কী\s*করতে\s*পারেন)[\s!.,?।]*$/i;

const EMERGENCY_RE = /(\b(emergency|999|police|ambulance|hospital|accident|injured|crime|robbery|danger|sos|lost\s*passport)\b|জরুরি|পুলিশ|অ্যাম্বুলেন্স|হাসপাতাল|দুর্ঘটনা|বিপদ|চুরি|পাসপোর্ট\s*হারিয়ে)/i;
const HUMAN_SUPPORT_RE = /(\b(talk\s*to\s*(an?\s*)?(admin|human|person|agent|support|staff)|speak\s*to\s*(someone|admin|human)|complaint|booking\s*(problem|issue|failed|error)|refund|scam|report\s*issue)\b|অ্যাডমিন|মানুষের\s*সাথে|সরাসরি\s*কথা|অভিযোগ|বুকিং\s*সমস্যা|সাপোর্ট)/i;

const FOLLOW_UP_RE = /(\b(that\s*place|this\s*place|there|that\s*site|it|its|more\s*details|tell\s*me\s*more|how\s*much\s*does\s*it\s*cost|entry\s*fee|opening\s*hours|nearby|how\s*to\s*(go|reach)|best\s*time|hotels?\s*there|guides?\s*there|budget\s*for\s*it)\b|ওখানে|সেখানে|ঐ\s*জায়গা|সেই\s*স্থান|আরও\s*তথ্য|খরচ\s*কত|কীভাবে\s*যাব|হোটেল\s*আছে|গাইড\s*আছে)/i;

const TOURISM_KEYWORDS_RE = /(bangladesh|heritage|site|place|visit|travel|trip|tour|itinerary|plan|hotel|stay|resort|guesthouse|lodge|guide|budget|cost|taka|bdt|museum|mosque|temple|fort|palace|archaeolog|unesco|colonial|mughal|sultanate|ancient|sea|beach|hill|island|haor|tea|forest|craft|kantha|dhaka|rajshahi|khulna|bagerhat|sylhet|chattogram|chittagong|rangpur|dinajpur|cumilla|bogura|naogaon|natore|narayanganj|bandarban|rangamati|khagrachari|sunamganj|ahsan|lalbagh|paharpur|somapura|mahasthangarh|kantajew|panam|puthia|shalban|tajhat|shait|sixty|sajek|cox|kuakata|sonargaon|jaflong|sreemangal|saint\s*martin|sundarban|বাংলাদেশ|ঐতিহ্য|দর্শনীয়|ভ্রমণ|ট্যুর|পরিকল্পনা|ভ্রমণসূচি|হোটেল|রিসোর্ট|থাকার|গাইড|বাজেট|খরচ|টাকা|মসজিদ|মন্দির|দুর্গ|কেল্লা|প্রাসাদ|জাদুঘর|সমুদ্র|সৈকত|পাহাড়|দ্বীপ|হাওর|চা|বন|আহসান|লালবাগ|পাহাড়পুর|সোমপুর|মহাস্থানগড়|কান্তজীউ|পানাম|পুঠিয়া|শালবন|তাজহাট|ষাট\s*গম্বুজ|সোনারগাঁও|সাজেক|কক্সবাজার|জাফলং|শ্রীমঙ্গল|সেন্ট\s*মার্টিন|বান্দরবান|সুন্দরবন|ঢাকা|রাজশাহী|খুলনা|সিলেট|চট্টগ্রাম|রংপুর|দিনাজপুর|কুমিল্লা|বগুড়া)/i;

export function resolveChatLanguage(preference = 'auto', message = '', siteLang = 'en') {
  if (preference === 'bn') return 'bn';
  if (preference === 'en') return 'en';
  if (/[\u0980-\u09FF]/.test(String(message || ''))) return 'bn';
  return siteLang === 'bn' ? 'bn' : 'en';
}

export function classifyChatMessage(message = '', history = []) {
  const q = String(message || '').trim();
  if (!q) return { intent: 'greeting', subType: 'hello', isEmergency: false };

  if (EMERGENCY_RE.test(q)) return { intent: 'needs_human', subType: 'emergency', isEmergency: true };
  if (HUMAN_SUPPORT_RE.test(q)) return { intent: 'needs_human', subType: 'support', isEmergency: false };

  if (GREETING_THANKS_RE.test(q)) return { intent: 'greeting', subType: 'thanks', isEmergency: false };
  if (GREETING_BYE_RE.test(q)) return { intent: 'greeting', subType: 'goodbye', isEmergency: false };
  if (GREETING_WHO_RE.test(q)) return { intent: 'greeting', subType: 'who', isEmergency: false };
  if (GREETING_HELLO_RE.test(q)) return { intent: 'greeting', subType: 'hello', isEmergency: false };

  if (OUT_OF_SCOPE_PATTERNS.some((re) => re.test(q))) {
    return { intent: 'off_topic', subType: 'out_of_scope', isEmergency: false };
  }

  const hasHistory = Array.isArray(history) && history.length > 0;
  if (hasHistory && FOLLOW_UP_RE.test(q)) {
    return { intent: 'follow_up', subType: 'context', isEmergency: false };
  }

  const matchesDest = DESTINATIONS.some((d) => {
    const ql = q.toLowerCase();
    return ql.includes(d.name.toLowerCase()) ||
      (d.slug && ql.includes(d.slug.replace(/-/g, ' '))) ||
      (d.id && ql.includes(d.id.replace(/-/g, ' '))) ||
      (d.nameBn && ql.includes(d.nameBn));
  });

  if (matchesDest || TOURISM_KEYWORDS_RE.test(q)) {
    return { intent: 'tourism', subType: 'query', isEmergency: false };
  }

  if (hasHistory && q.split(/\s+/).length <= 6) {
    return { intent: 'follow_up', subType: 'short', isEmergency: false };
  }

  return { intent: 'off_topic', subType: 'unrelated', isEmergency: false };
}

function inferDestinationFromHistory(history = [], lastDestinationId = null) {
  if (lastDestinationId) {
    const d = getDestinationById(lastDestinationId);
    if (d) return d;
  }
  const recent = Array.isArray(history) ? history.slice(-6).reverse() : [];
  for (const turn of recent) {
    const text = String(turn?.text || '').toLowerCase();
    for (const d of DESTINATIONS) {
      if (
        text.includes(d.name.toLowerCase()) ||
        (d.nameBn && text.includes(d.nameBn)) ||
        text.includes(d.id.replace(/-/g, ' '))
      ) {
        return d;
      }
    }
  }
  return null;
}

export function generateRuleBasedChatReply({ message, language = 'en', lastDestinationId = null, history = [] }) {
  const lang = language === 'bn' ? 'bn' : 'en';
  const q = String(message || '').toLowerCase().trim();
  const classification = classifyChatMessage(message, history);

  // 1. Needs Human / Emergency (checked before DB)
  if (classification.intent === 'needs_human') {
    const reply = classification.isEmergency
      ? (lang === 'bn'
        ? 'এটি জরুরি পরিস্থিতি বলে মনে হচ্ছে। অনুগ্রহ করে অবিলম্বে বাংলাদেশের জাতীয় জরুরি সেবা **৯৯৯ (999)** নম্বরে কল করুন (পুলিশ, অ্যাম্বুলেন্স বা ফায়ার সার্ভিস)। বুকিং বা প্ল্যাটফর্ম সংক্রান্ত সহায়তার জন্য নিচের বাটনে ক্লিক করে সরাসরি অ্যাডমিনের সাথে কথা বলুন।'
        : 'This sounds like an urgent situation. Please call Bangladesh National Emergency Service **999** immediately for police, ambulance, or fire assistance. For booking or platform support, click **Talk to an admin** below.')
      : (lang === 'bn'
        ? 'অবশ্যই — বুকিং সমস্যা, অভিযোগ বা সরাসরি সহায়তার জন্য আপনি আমাদের লাইভ সাপোর্ট অ্যাডমিনের সাথে কথা বলতে পারেন। নিচের **"অ্যাডমিনের সাথে কথা বলুন"** বাটনে ক্লিক করুন।'
        : 'Of course — for booking issues, complaints, or personal assistance, you can connect directly with a live support admin using the **Talk to an admin** button below.');

    return {
      reply,
      classification: 'needs_human',
      isEmergency: classification.isEmergency,
      needsHuman: true,
      showQuickPrompts: false,
      destinations: [],
      hotels: [],
      guides: [],
      actionLinks: [],
      lastDestinationId,
      mode: 'rule'
    };
  }

  // 2. Greetings & Small Talk (NO database search!)
  if (classification.intent === 'greeting') {
    let reply = '';
    if (classification.subType === 'thanks') {
      reply = lang === 'bn'
        ? 'স্বাগতম! বাংলাদেশের ঐতিহাসিক স্থান, গন্তব্য, হোটেল, স্থানীয় গাইড বা বাজেট পরিকল্পনা নিয়ে আরও কোনো প্রশ্ন থাকলে নির্দ্বিধায় জিজ্ঞাসা করুন।'
        : "You're very welcome! Feel free to ask anytime about Bangladesh heritage places, destinations, hotels, local guides, or trip budgets.";
    } else if (classification.subType === 'goodbye') {
      reply = lang === 'bn'
        ? 'বিদায় ও নিরাপদ ভ্রমণের শুভকামনা! বাংলাদেশের ঐতিহ্য ভ্রমণে সাহায্যের প্রয়োজন হলে আবার আসবেন।'
        : 'Goodbye and safe travels! Come back anytime you need help planning a Bangladesh heritage trip.';
    } else if (classification.subType === 'who') {
      reply = lang === 'bn'
        ? 'আমি **ওয়ান্ডার অ্যান্ড হেরিটেজ এআই গাইড**। আমি বাংলাদেশের ঐতিহাসিক স্থান, দর্শনীয় গন্তব্য, যাচাইকৃত হোটেল, স্থানীয় গাইড এবং ভ্রমণ বাজেট পরিকল্পনায় আপনাকে সাহায্য করতে পারি।'
        : "I'm the **Wander & Heritage AI Guide**. I help you explore Bangladesh heritage sites, destinations, stays, local guides, trip itineraries, and travel budgets.";
    } else {
      reply = lang === 'bn'
        ? 'হ্যালো! ওয়ান্ডার অ্যান্ড হেরিটেজে স্বাগতম। আমি বাংলাদেশের ঐতিহাসিক স্থান, গন্তব্য, হোটেল, স্থানীয় গাইড, ভ্রমণ পরিকল্পনা ও বাজেট নিয়ে সাহায্য করতে পারি। নিচের যেকোনো প্রশ্ন বেছে নিন বা নিজের প্রশ্ন লিখুন:'
        : 'Hello! Welcome to **Wander & Heritage**. I can help with Bangladesh heritage places, destinations, hotels, local guides, trip planning, and budgets. Pick a prompt below or ask your own question:';
    }

    return {
      reply,
      classification: 'greeting',
      needsHuman: false,
      showQuickPrompts: true,
      destinations: [],
      hotels: [],
      guides: [],
      actionLinks: [],
      lastDestinationId,
      mode: 'rule'
    };
  }

  // 3. Off-topic polite 1-sentence refusal
  if (classification.intent === 'off_topic') {
    return {
      reply: lang === 'bn'
        ? 'আমি কেবল বাংলাদেশের ঐতিহ্য, পর্যটন স্থান, হোটেল, গাইড এবং ভ্রমণ পরিকল্পনা সংক্রান্ত প্রশ্নের উত্তর দিতে পারি।'
        : 'I can only help with Bangladesh heritage sites, destinations, hotels, local guides, and travel planning.',
      classification: 'off_topic',
      needsHuman: false,
      showQuickPrompts: true,
      destinations: [],
      hotels: [],
      guides: [],
      actionLinks: [],
      lastDestinationId,
      mode: 'rule'
    };
  }

  // 4. Specific destination match (tourism)
  for (const dest of DESTINATIONS) {
    const matched =
      q.includes(dest.name.toLowerCase()) ||
      (dest.slug && q.includes(dest.slug.replace(/-/g, ' '))) ||
      (dest.id && q.includes(dest.id.replace(/-/g, ' '))) ||
      (dest.nameBn && q.includes(dest.nameBn)) ||
      (dest.id === 'ahsan-manzil' && /আহসান\s*মঞ্জিল|ahsan\s*manzil/i.test(q)) ||
      (dest.id === 'lalbagh-fort' && /লালবাগ|lalbagh/i.test(q)) ||
      (dest.id === 'sixty-dome-mosque' && /ষাট\s*গম্বুজ|sixty\s*dome|shait\s*gumbad/i.test(q)) ||
      (dest.id === 'paharpur' && /পাহাড়পুর|সোমপুর|paharpur|somapura/i.test(q)) ||
      (dest.id === 'sajek-valley' && /সাজেক|sajek/i.test(q)) ||
      (dest.id === 'coxs-bazar' && /কক্সবাজার|cox/i.test(q)) ||
      (dest.id === 'jaflong' && /জাফলং|jaflong/i.test(q)) ||
      (dest.id === 'sreemangal' && /শ্রীমঙ্গল|sreemangal/i.test(q)) ||
      (dest.id === 'saint-martin' && /সেন্ট\s*মার্টিন|saint\s*martin/i.test(q));

    if (matched) {
      const stays = getHotelsForPlace(dest.id).slice(0, 3);
      const guides = getGuidesForPlace(dest.id).slice(0, 3);
      const reply = lang === 'bn'
        ? `${dest.nameBn || dest.name} [ID: ${dest.id}] (${dest.district}, ${divLabel(dest.division, 'bn')}) সম্পর্কে যাচাইকৃত তথ্য:\n• পরিচিতি: ${dest.summary}\n• যাতায়াত: ${dest.howToReach}\n• উপযুক্ত সময়: ${dest.bestTime}\n• আনুমানিক বাজেট: ${dest.estimatedBudget || 'স্থানীয়ভাবে যাচাই করুন'}`
        : `Verified details for **${dest.name}** [ID: ${dest.id}] (${dest.district}, ${dest.division} Division):\n• Overview: ${dest.summary}\n• How to reach: ${dest.howToReach}\n• Best time: ${dest.bestTime}\n• Budget guide: ${dest.estimatedBudget || 'Check locally'}`;

      return {
        reply,
        classification: 'tourism',
        destinations: [dest],
        hotels: stays,
        guides,
        actionLinks: [
          { label: lang === 'bn' ? 'বিস্তারিত পাতা দেখুন' : 'View Site Details', href: `destination-detail.html?id=${dest.id}` },
          { label: lang === 'bn' ? 'ট্যুর প্ল্যানারে যোগ করুন' : 'Plan Trip Here', href: `planner.html?add=${dest.id}` }
        ],
        lastDestinationId: dest.id,
        mode: 'rule'
      };
    }
  }

  // 5. Context-aware follow-up (uses lastDestinationId or last 6 history messages)
  const contextDest = inferDestinationFromHistory(history, lastDestinationId);
  if (contextDest && (classification.intent === 'follow_up' || /how to|reach|route|hotel|stay|guide|budget|cost|যাওয়া|যাব|হোটেল|গাইড|খরচ|বাজেট/i.test(q))) {
    if (/how to|reach|route|transport|যাওয়া|যাব|যাতায়াত/i.test(q)) {
      return {
        reply: lang === 'bn'
          ? `${contextDest.nameBn || contextDest.name} [ID: ${contextDest.id}]-এ যাতায়াত: ${contextDest.howToReach}`
          : `Travel guidance for **${contextDest.name}** [ID: ${contextDest.id}]: ${contextDest.howToReach}`,
        classification: 'follow_up',
        destinations: [contextDest],
        hotels: [],
        guides: [],
        actionLinks: [{ label: lang === 'bn' ? 'বিস্তারিত ও মানচিত্র' : 'Full Route & Map', href: `destination-detail.html?id=${contextDest.id}` }],
        lastDestinationId: contextDest.id,
        mode: 'rule'
      };
    }
    if (/hotel|stay|resort|হোটেল|থাকা|রিসোর্ট/i.test(q)) {
      const stays = getHotelsForPlace(contextDest.id);
      return {
        reply: stays.length
          ? (lang === 'bn'
            ? `${contextDest.nameBn || contextDest.name}-এর কাছাকাছি তালিকাভুক্ত আবাসন (ID: ${stays.map((s) => s.id).join(', ')}):`
            : `Listed stays near **${contextDest.name}** (IDs: ${stays.map((s) => s.id).join(', ')}):`)
          : (lang === 'bn'
            ? `${contextDest.nameBn || contextDest.name}-এর জন্য সরাসরি নির্ধারিত হোটেল তালিকাভুক্ত নেই — জেলা শহরের হোটেলগুলো দেখুন।`
            : `No dedicated stays are linked directly to ${contextDest.name} in our catalog yet; browse district stays below.`),
        classification: 'follow_up',
        destinations: [],
        hotels: stays,
        guides: [],
        actionLinks: [{ label: lang === 'bn' ? 'সকল হোটেল দেখুন' : 'Browse All Stays', href: 'hotels.html' }],
        lastDestinationId: contextDest.id,
        mode: 'rule'
      };
    }
    if (/guide|গাইড/i.test(q)) {
      const guides = getGuidesForPlace(contextDest.id);
      return {
        reply: guides.length
          ? (lang === 'bn'
            ? `${contextDest.nameBn || contextDest.name}-এর জন্য নিবন্ধিত গাইড (ID: ${guides.map((g) => g.id).join(', ')}):`
            : `Registered guides covering **${contextDest.name}** (IDs: ${guides.map((g) => g.id).join(', ')}):`)
          : (lang === 'bn'
            ? `${contextDest.nameBn || contextDest.name}-এর জন্য সরাসরি নির্ধারিত গাইড এখনো তালিকাভুক্ত হয়নি।`
            : `No dedicated guide is currently linked to ${contextDest.name}; browse all guides below.`),
        classification: 'follow_up',
        destinations: [],
        hotels: [],
        guides,
        actionLinks: [{ label: lang === 'bn' ? 'সকল গাইড দেখুন' : 'View All Guides', href: 'guides.html' }],
        lastDestinationId: contextDest.id,
        mode: 'rule'
      };
    }
    return {
      reply: lang === 'bn'
        ? `${contextDest.nameBn || contextDest.name} [ID: ${contextDest.id}] সম্পর্কে অতিরিক্ত তথ্য:\n• উপযুক্ত সময়: ${contextDest.bestTime}\n• আনুমানিক বাজেট: ${contextDest.estimatedBudget || 'স্থানীয়ভাবে যাচাই করুন'}\n• যাতায়াত: ${contextDest.howToReach}`
        : `More details on **${contextDest.name}** [ID: ${contextDest.id}]:\n• Best time: ${contextDest.bestTime}\n• Budget guide: ${contextDest.estimatedBudget || 'Check locally'}\n• Route: ${contextDest.howToReach}`,
      classification: 'follow_up',
      destinations: [contextDest],
      hotels: getHotelsForPlace(contextDest.id).slice(0, 2),
      guides: getGuidesForPlace(contextDest.id).slice(0, 2),
      actionLinks: [{ label: lang === 'bn' ? 'বিস্তারিত পাতা দেখুন' : 'View Site Details', href: `destination-detail.html?id=${contextDest.id}` }],
      lastDestinationId: contextDest.id,
      mode: 'rule'
    };
  }

  // 6. Multi-day trip plan request
  if (/plan|itinerary|3-day|৩ দিন|ভ্রমণ পরিকল্পনা|ভ্রমণসূচি/i.test(q)) {
    const heritageSample = DESTINATIONS.filter((d) => d.sector === 'historical-heritage').slice(0, 4);
    return {
      reply: lang === 'bn'
        ? `৩ দিনের ঐতিহ্য ভ্রমণের একটি প্রস্তাবিত সূচি: ১ম দিন — আহসান মঞ্জিল ও লালবাগ কেল্লা (ঢাকা), ২য় দিন — পানাম নগর (সোনারগাঁও), ৩য় দিন — আমাদের ট্যুর প্ল্যানার বা এআই ভ্রমণ পরামর্শ পাতায় আপনার বাজেট অনুযায়ী পূর্ণ সূচি তৈরি করুন।`
        : `For a 3-day Bangladesh heritage trip, combine Old Dhaka (Ahsan Manzil & Lalbagh Fort), Panam City (Sonargaon), or the northern Varendra circuit (Mahasthangarh & Paharpur). Build your custom day-by-day route on AI Trip Suggestions or Tour Planner:`,
      classification: 'tourism',
      destinations: heritageSample,
      hotels: [],
      guides: [],
      actionLinks: [
        { label: lang === 'bn' ? 'এআই ভ্রমণ পরামর্শ খুলুন' : 'Open AI Trip Suggestions', href: 'ai-suggestions.html' },
        { label: lang === 'bn' ? 'ট্যুর প্ল্যানার খুলুন' : 'Open Tour Planner', href: 'planner.html' }
      ],
      lastDestinationId,
      mode: 'rule'
    };
  }

  // 7. Budget / Cost estimation (strictly from catalog records)
  if (/budget|cost|price|taka|bdt|বাজেট|খরচ|টাকা/i.test(q)) {
    return {
      reply: lang === 'bn'
        ? `তালিকাভুক্ত হোটেলের নমুনা ভাড়া এবং গাইডের দৈনিক ফি আমাদের ক্যালকুলেটরে হিসাব করতে পারেন (বুকিংয়ের আগে স্থানীয় মূল্য যাচাই করুন):`
        : `Use our Cost Calculator to estimate transport, stays, meals, and guide fees in BDT (৳) using catalog sample ranges (always confirm live local rates before booking):`,
      classification: 'tourism',
      destinations: [],
      hotels: HOTELS.slice(0, 2),
      guides: GUIDES.slice(0, 2),
      actionLinks: [
        { label: lang === 'bn' ? 'খরচ ক্যালকুলেটর খুলুন' : 'Launch Cost Calculator', href: 'calculator.html' },
        { label: lang === 'bn' ? 'এআই ভ্রমণ পরামর্শ' : 'AI Trip Suggestions', href: 'ai-suggestions.html' }
      ],
      lastDestinationId,
      mode: 'rule'
    };
  }

  // 8. General Hotels / Guides query
  if (/(hotel|stay|resort|হোটেল|রিসোর্ট)/.test(q) || /(guide|গাইড)/.test(q)) {
    const topHotels = HOTELS.slice(0, 3);
    const topGuides = GUIDES.slice(0, 3);
    return {
      reply: lang === 'bn'
        ? `আমাদের ডাটাবেস থেকে নমুনা আবাসন ও স্থানীয় গাইডের তালিকা নিচে দেওয়া হলো:`
        : `Here are sample stays and local guides from our catalog:`,
      classification: 'tourism',
      destinations: [],
      hotels: topHotels,
      guides: topGuides,
      actionLinks: [
        { label: lang === 'bn' ? 'সকল হোটেল' : 'All Stays', href: 'hotels.html' },
        { label: lang === 'bn' ? 'সকল গাইড' : 'All Guides', href: 'guides.html' }
      ],
      lastDestinationId,
      mode: 'rule'
    };
  }

  // 9. Tourism sector / keyword retrieval (5–10 records)
  const ctx = retrieveContextForQuery(q);
  if (ctx.destinations.length > 0) {
    return {
      reply: lang === 'bn'
        ? `আপনার প্রশ্নের সাথে সামঞ্জস্যপূর্ণ ${ctx.destinations.length}টি যাচাইকৃত গন্তব্য পাওয়া গেছে:`
        : `Found ${ctx.destinations.length} verified Bangladesh destination(s) matching your query:`,
      classification: 'tourism',
      destinations: ctx.destinations.slice(0, 5),
      hotels: ctx.hotels.slice(0, 2),
      guides: ctx.guides.slice(0, 2),
      actionLinks: [
        { label: lang === 'bn' ? 'সব গন্তব্য দেখুন' : 'Explore All Destinations', href: 'sites.html' }
      ],
      lastDestinationId: ctx.destinations[0]?.id || lastDestinationId,
      mode: 'rule'
    };
  }

  // 10. Grounded catalog fallback for unmatched tourism queries (NO "database match" error phrasing)
  const fallbackDests = DESTINATIONS.filter((d) => d.sector === 'historical-heritage').slice(0, 3);
  return {
    reply: lang === 'bn'
      ? `আমাদের বর্তমান তালিকায় এই নির্দিষ্ট বিষয়ের বিস্তারিত রেকর্ড এখনো নেই। তবে নিচের যাচাইকৃত বাংলাদেশের ঐতিহাসিক স্থানগুলো দেখতে পারেন:`
      : `I don't have a specific record for that query in our current catalog yet, so I won't guess details. Here are verified Bangladesh heritage places I can help you with:`,
    classification: 'tourism',
    showQuickPrompts: true,
    destinations: fallbackDests,
    hotels: [],
    guides: [],
    actionLinks: [
      { label: lang === 'bn' ? 'এআই ভ্রমণ পরামর্শ' : 'AI Trip Suggestions', href: 'ai-suggestions.html' }
    ],
    lastDestinationId,
    mode: 'rule'
  };
}
