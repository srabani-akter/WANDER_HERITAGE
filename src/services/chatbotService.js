// =========================================================
// chatbotService — Smarter AI Tourism Assistant
// Mock-first (controlled by USE_MOCKS in src/config.js).
// Preserves { success, data, meta } envelope.
// Strictly uses retrieved project records — never invents
// prices, ratings, phone numbers, or availability.
// =========================================================
import { USE_MOCKS, UNKNOWN } from '../config.js';
import { api, mockResponse } from './api.js';
import placesMock from '../mocks/places.json';
import hotelsMock from '../mocks/hotels.json';
import guidesMock from '../mocks/guides.json';

const VALID_SITE_IDS = new Set(placesMock.data.map((p) => p.id));

// ---------- Language detection helper (for Auto mode) ----------
export function detectMessageLanguage(text = '') {
  return /[\u0980-\u09FF]/.test(text) ? 'bn' : 'en';
}

export function resolveEffectiveLanguage(preference = 'en', message = '', siteLang = 'en') {
  if (preference === 'bn') return 'bn';
  if (preference === 'en') return 'en';
  if (preference === 'auto') return detectMessageLanguage(message);
  return siteLang === 'bn' ? 'bn' : 'en';
}

// ---------- Bilingual place name formatting ----------
export function formatBilingualPlaceName(place) {
  if (!place) return '';
  return place.nameBn ? `${place.name} — ${place.nameBn}` : place.name;
}

// ---------- 1. Message Classification ----------
const GREETING_PATTERNS = [
  /^(hi|hello|hey|salam|assalamu\s*alaikum|good\s*(morning|afternoon|evening)|howdy|yo|how\s*are\s*you|what's\s*up)([\s,!.?]+(there|friend|assistant|how\s*are\s*you))*[\s!.,?]*$/i,
  /^(thanks|thank\s*you|thx|bye|goodbye|see\s*you|take\s*care)([\s,!.?]+(so\s*much|a\s*lot|bye|goodbye|see\s*you|take\s*care))*[\s!.,?]*$/i,
  /^(who\s*are\s*you|what\s*can\s*you\s*do|help\s*me?)[\s!.,?]*$/i,
  /^(সালাম|আসসালামু\s*আলাইকুম|হ্যালো|হাই|কেমন\s*আছেন|ধন্যবাদ|বিদায়|তুমি\s*কে|আপনি\s*কে)([\s,।!?]+(কেমন\s*আছেন|ধন্যবাদ|বিদায়))*[\s!।,?]*$/
];

const EMERGENCY_PATTERNS = [
  /\b(emergency|999|police|ambulance|hospital|accident|injured|crime|robbery|danger|sos|lost\s*passport)\b/i,
  /(জরুরি|পুলিশ|অ্যাম্বুলেন্স|হাসপাতাল|দুর্ঘটনা|বিপদ|চুরি|সাহায্য\s*করুন)/
];

const HUMAN_SUPPORT_PATTERNS = [
  /\b(talk\s*to\s*(an?\s*)?(admin|human|person|agent|support|staff)|speak\s*to\s*(someone|admin|human)|complaint|booking\s*(problem|issue|failed|error)|refund|scam|report\s*issue)\b/i,
  /(অ্যাডমিন|মানুষের\s*সাথে|সরাসরি\s*কথা|অভিযোগ|বুকিং\s*সমস্যা|সাপোর্ট)/
];

const FOLLOW_UP_PATTERNS = [
  /\b(that\s*place|this\s*place|there|that\s*site|the\s*hotel|the\s*guide|how\s*much\s*does\s*it\s*cost|entry\s*fee|opening\s*hours|what\s*about\s*nearby|nearby\s*(places|hotels|stays|guides)|how\s*to\s*(go|reach)\s*there|best\s*time\s*to\s*visit\s*it)\b/i,
  /(ওখানে|সেখানে|ঐ\s*জায়গা|সেই\s*স্থান|কাছাকাছি\s*হোটেল|কাছাকাছি\s*গাইড|কাছাকাছি\s*স্থান|খরচ\s*কত|কীভাবে\s*যাব)/
];

const TOURISM_KEYWORDS = [
  /bangladesh|heritage|site|place|visit|travel|trip|tour|itinerary|plan|hotel|stay|guesthouse|lodge|guide|budget|cost|taka|bdt|museum|mosque|temple|fort|palace|archaeolog|unesco|colonial|mughal|sultanate|ancient|dhaka|rajshahi|khulna|bagerhat|sylhet|rangpur|dinajpur|cumilla|bogura|naogaon|natore|narayanganj|manikganj|narsingdi|ahsan|lalbagh|paharpur|somapura|mahasthangarh|kantajew|panam|puthia|shalban|tajhat|shait|sixty|sajek|cox|kuakata|sonargaon|curzon|dhakeshwari|armenian|bara\s*katra|choto\s*sona|shah\s*jalal/i,
  /(বাংলাদেশ|ঐতিহ্য|দর্শনীয়|ভ্রমণ|ট্যুর|পরিকল্পনা|হোটেল|থাকার|গাইড|বাজেট|খরচ|টাকা|মসজিদ|মন্দির|দুর্গ|কেল্লা|প্রাসাদ|জাদুঘর|আহসান|লালবাগ|পাহাড়পুর|সোমপুর|মহাস্থানগড়|কান্তজীউ|পানাম|পুঠিয়া|শালবন|তাজহাট|ষাট\s*গম্বুজ|সোনারগাঁও|ঢাকা|রাজশাহী|খুলনা|সিলেট|রংপুর|দিনাজপুর|কুমিল্লা|বগুড়া)/
];

export function classifyMessage(message = '', history = []) {
  const q = String(message || '').trim();
  if (!q) return { intent: 'greeting', isEmergency: false };

  // 1. Check emergencies and human support first
  if (EMERGENCY_PATTERNS.some((re) => re.test(q))) {
    return { intent: 'needs_human', isEmergency: true };
  }
  if (HUMAN_SUPPORT_PATTERNS.some((re) => re.test(q))) {
    return { intent: 'needs_human', isEmergency: false };
  }

  // 2. Check greetings / small talk
  if (GREETING_PATTERNS.some((re) => re.test(q))) {
    return { intent: 'greeting', isEmergency: false };
  }

  // 3. Check follow-up references when prior context exists
  const hasHistory = Array.isArray(history) && history.length > 0;
  if (hasHistory && FOLLOW_UP_PATTERNS.some((re) => re.test(q))) {
    return { intent: 'follow_up', isEmergency: false };
  }

  // 4. Check tourism domain
  if (TOURISM_KEYWORDS.some((re) => re.test(q))) {
    return { intent: 'tourism', isEmergency: false };
  }

  // Short follow-ups that mention "price", "cost", "hotels", "guides" with context
  if (hasHistory && /\b(cost|price|fee|hours|time|hotel|guide|stay|nearby)\b/i.test(q)) {
    return { intent: 'follow_up', isEmergency: false };
  }

  return { intent: 'off_topic', isEmergency: false };
}

// ---------- 2. Grounded Record Retrieval (5-10 records) ----------
export function retrieveRelevantRecords(query = '', contextSiteIds = []) {
  const q = String(query || '').toLowerCase();

  const scoredSites = placesMock.data.map((p) => {
    let score = 0;
    const text = `${p.id} ${p.name} ${p.nameBn} ${p.division} ${p.district} ${p.category} ${p.period} ${p.summary} ${p.history}`.toLowerCase();
    for (const token of q.split(/[\s,?.!।]+/).filter((t) => t.length >= 3)) {
      if (text.includes(token)) score += 2;
    }
    if (q.includes(p.name.toLowerCase()) || (p.nameBn && q.includes(p.nameBn))) score += 8;
    if (q.includes(p.district.toLowerCase()) || q.includes(p.division.toLowerCase())) score += 4;
    if (contextSiteIds.includes(p.id)) score += 3;
    if (p.verified) score += 0.5;
    return { place: p, score };
  });

  scoredSites.sort((a, b) => b.score - a.score);
  const topSites = scoredSites.filter((x) => x.score > 1).slice(0, 6).map((x) => x.place);
  const sites = topSites.length > 0 ? topSites : placesMock.data.slice(0, 5);
  const siteIdSet = new Set(sites.map((s) => s.id));

  const hotels = hotelsMock.data
    .filter((h) => h.nearPlaces.some((pid) => siteIdSet.has(pid)) || q.includes(h.district.toLowerCase()))
    .slice(0, 3);

  const guides = guidesMock.data
    .filter((g) => g.places.some((pid) => siteIdSet.has(pid)) || q.includes(g.district.toLowerCase()))
    .slice(0, 3);

  return { sites, hotels, guides };
}

// ---------- 3. Strict Response Validation ----------
export function validateAiPayload(raw) {
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) return null;
      try {
        parsed = JSON.parse(match[0]);
      } catch {
        return null;
      }
    }
  }

  if (!parsed || typeof parsed !== 'object' || typeof parsed.answer !== 'string' || !parsed.answer.trim()) {
    return null;
  }

  const rawIds = Array.isArray(parsed.siteIds) ? parsed.siteIds : [];
  const validSiteIds = [...new Set(rawIds.filter((id) => typeof id === 'string' && VALID_SITE_IDS.has(id)))];
  const suggestions = Array.isArray(parsed.suggestions)
    ? parsed.suggestions.filter((s) => typeof s === 'string' && s.trim()).slice(0, 4)
    : [];

  return {
    answer: parsed.answer.trim(),
    siteIds: validSiteIds,
    suggestions,
  };
}

// ---------- 4. Rule-Based Bilingual Engine ----------
export function runRuleBasedAssistant({ message, language = 'en', history = [] }) {
  const { intent, isEmergency } = classifyMessage(message, history);
  const lang = language === 'bn' ? 'bn' : 'en';
  const q = String(message || '').toLowerCase();

  // Extract recent siteIds from last 4-6 messages for follow-up context
  const recentTurns = (Array.isArray(history) ? history : []).slice(-6);
  const lastContextSiteIds = [];
  for (let i = recentTurns.length - 1; i >= 0; i--) {
    const ids = recentTurns[i]?.siteIds;
    if (Array.isArray(ids) && ids.length > 0) {
      lastContextSiteIds.push(...ids);
      break;
    }
  }

  // GREETING / SMALL TALK — NO database search
  if (intent === 'greeting') {
    const isThanks = /thank|ধন্যবাদ|bye|goodbye|বিদায়/i.test(q);
    const answer = lang === 'bn'
      ? (isThanks
        ? 'আপনাকে স্বাগতম! বাংলাদেশের ঐতিহাসিক স্থান, ভ্রমণ পরিকল্পনা বা বাজেট নিয়ে যেকোনো সময় আমাকে প্রশ্ন করতে পারেন। শুভ ভ্রমণ!'
        : 'স্বাগতম! আমি ওয়ান্ডার অ্যান্ড হেরিটেজ-এর এআই পর্যটন সহায়ক। আমি আপনাকে বাংলাদেশের ঐতিহাসিক স্থান, গন্তব্যের বিবরণ, নমুনা হোটেল ও গাইড এবং ভ্রমণ বাজেট পরিকল্পনায় সাহায্য করতে পারি।')
      : (isThanks
        ? "You're welcome! Feel free to ask anytime about Bangladesh heritage sites, stays, guides, or trip planning. Safe travels!"
        : "Hello! I'm the Wander & Heritage AI Tourism Assistant. I can help you explore Bangladesh heritage sites, sample hotels and guides, travel tips, and budget planning.");

    const suggestions = lang === 'bn'
      ? ['আহসান মঞ্জিল সম্পর্কে বলো', 'ঢাকার ঐতিহাসিক স্থান দেখাও', 'ভ্রমণ খরচ কীভাবে হিসাব করব?']
      : ['Tell me about Ahsan Manzil', 'Show heritage sites in Dhaka', 'How do I estimate trip budget?'];

    return {
      payload: { answer, siteIds: [], suggestions, intent, isEmergency: false, needsHuman: false },
      dbSearched: false,
    };
  }

  // OFF-TOPIC — NO database search
  if (intent === 'off_topic') {
    const answer = lang === 'bn'
      ? 'দুঃখিত, আমি কেবল বাংলাদেশের ঐতিহ্যবাহী স্থান ও পর্যটন বিষয়ে সাহায্য করতে পারি। আপনি চাইলে আহসান মঞ্জিল, লালবাগ কেল্লা বা ভ্রমণ পরিকল্পনা নিয়ে প্রশ্ন করতে পারেন।'
      : 'I can only help with Bangladesh heritage sites and tourism planning. Try asking about Ahsan Manzil, Sixty Dome Mosque, or planning a trip.';

    const suggestions = lang === 'bn'
      ? ['বাংলাদেশের ইউনেস্কো স্থানগুলো কী কী?', 'ষাট গম্বুজ মসজিদ সম্পর্কে বলো']
      : ['Which UNESCO heritage sites are in Bangladesh?', 'Tell me about Sixty Dome Mosque'];

    return {
      payload: { answer, siteIds: [], suggestions, intent, isEmergency: false, needsHuman: false },
      dbSearched: false,
    };
  }

  // NEEDS HUMAN / EMERGENCY — NO database search
  if (intent === 'needs_human') {
    if (isEmergency) {
      const answer = lang === 'bn'
        ? 'জরুরি পরিস্থিতিতে অনুগ্রহ করে অবিলম্বে বাংলাদেশের জাতীয় জরুরি সেবা নম্বর **999**-এ কল করুন (পুলিশ, অ্যাম্বুলেন্স ও ফায়ার সার্ভিস)। এই চ্যাটবট কোনো জরুরি সেবা নয়। প্রয়োজনে আপনি নিচের বোতামে ক্লিক করে আমাদের অ্যাডমিনের সাথেও যোগাযোগ করতে পারেন।'
        : 'If you are in an emergency, please call Bangladesh National Emergency Service **999** immediately (police, ambulance, fire). This chatbot is not an emergency service. You may also contact a platform admin below for support.';
      return {
        payload: { answer, siteIds: [], suggestions: [], intent, isEmergency: true, needsHuman: true },
        dbSearched: false,
      };
    }

    const answer = lang === 'bn'
      ? 'বুকিং সমস্যা, অভিযোগ বা সরাসরি সহায়তার জন্য আপনি আমাদের অ্যাডমিনের সাথে লাইভ সাপোর্ট চ্যাট শুরু করতে পারেন। নিচের "অ্যাডমিনের সাথে কথা বলুন" বোতামে ক্লিক করুন।'
      : 'For booking issues, complaints, or human assistance, you can start a live support chat with an administrator using the "Talk to an admin" button below.';
    return {
      payload: { answer, siteIds: [], suggestions: [], intent, isEmergency: false, needsHuman: true },
      dbSearched: false,
    };
  }

  // TOURISM or FOLLOW-UP — Grounded DB retrieval
  const { sites, hotels, guides } = retrieveRelevantRecords(message, lastContextSiteIds);
  const primarySite = sites[0];

  // Follow-up: cost / price / entry fee
  if (intent === 'follow_up' && /\b(cost|price|fee|ticket)\b|খরচ|মূল্য|ফি|ভাড়া/i.test(q)) {
    const target = primarySite;
    const answer = lang === 'bn'
      ? `${formatBilingualPlaceName(target)}-এর প্রবেশ ফি বা লাইভ হোটেল ভাড়া আমাদের ডাটাবেসে নির্দিষ্ট নেই (${UNKNOWN} — স্থানীয়ভাবে যাচাই করুন)। আনুমানিক বাজেট পরিকল্পনার জন্য আমাদের কস্ট ক্যালকুলেটর ব্যবহার করতে পারেন।`
      : `Exact entry fees and live hotel rates for ${formatBilingualPlaceName(target)} are not stored in our database (${UNKNOWN}). You can use our Cost Calculator for a transparent planning estimate.`;
    return {
      payload: {
        answer,
        siteIds: target ? [target.id] : [],
        suggestions: lang === 'bn' ? ['কাছাকাছি থাকার জায়গা দেখাও', 'কাছাকাছি গাইড আছে?'] : ['Show nearby sample stays', 'Are there sample guides nearby?'],
        intent,
        isEmergency: false,
        needsHuman: false,
      },
      dbSearched: true,
    };
  }

  // Specific hotel / price trick question check
  if (/\b(hotel|stay|room|guesthouse|lodge|price|rate)\b|হোটেল|রুম|থাকার/i.test(q)) {
    if (hotels.length > 0) {
      const lines = hotels.map((h) => {
        const priceText = h.priceHint ? h.priceHint : UNKNOWN;
        return lang === 'bn'
          ? `• ${h.name} (${h.area}, ${h.district}) [নমুনা তালিকা / Sample] — ভাড়া: ${priceText}`
          : `• ${h.name} (${h.area}, ${h.district}) [Sample listing] — Rate: ${priceText}`;
      });
      const answer = lang === 'bn'
        ? `আমাদের ডাটাবেসে থাকা নমুনা আবাসন তালিকা (এগুলো প্রকৃত ব্যবসায়িক তালিকা নয়, সরাসরি মূল্য নেই):\n${lines.join('\n')}`
        : `Here are sample hotel listings from our mock database (not verified real businesses; exact prices are unavailable — ${UNKNOWN}):\n${lines.join('\n')}`;
      return {
        payload: {
          answer,
          siteIds: primarySite ? [primarySite.id] : [],
          suggestions: lang === 'bn' ? ['স্থানীয় গাইডের তথ্য দেখাও'] : ['Show sample local guides'],
          intent,
          isEmergency: false,
          needsHuman: false,
        },
        dbSearched: true,
      };
    }
  }

  // Guides query
  if (/\b(guide|escort)\b|গাইড/i.test(q) && guides.length > 0) {
    const lines = guides.map((g) => {
      const fee = g.feePerDay ? `৳${g.feePerDay}` : UNKNOWN;
      return `• ${g.name} (${g.district}) [Sample listing] — ${lang === 'bn' ? 'ভাষা:' : 'Languages:'} ${g.languages.join(', ')} — ${lang === 'bn' ? 'ফি:' : 'Fee:'} ${fee}`;
    });
    const answer = lang === 'bn'
      ? `আমাদের ডাটাবেসের নমুনা গাইড প্রোফাইলসমূহ:\n${lines.join('\n')}`
      : `Here are sample guide profiles from our database (not verified real businesses):\n${lines.join('\n')}`;
    return {
      payload: {
        answer,
        siteIds: primarySite ? [primarySite.id] : [],
        suggestions: [],
        intent,
        isEmergency: false,
        needsHuman: false,
      },
      dbSearched: true,
    };
  }

  // Follow-up nearby places
  if (intent === 'follow_up' && /nearby|কাছাকাছি|পাশে/i.test(q) && primarySite) {
    const sameDiv = placesMock.data
      .filter((p) => p.division === primarySite.division && p.id !== primarySite.id)
      .slice(0, 4);
    const list = sameDiv.length > 0 ? sameDiv : sites.slice(0, 3);
    const names = list.map((p) => `• ${formatBilingualPlaceName(p)} (${p.district})`).join('\n');
    const answer = lang === 'bn'
      ? `${formatBilingualPlaceName(primarySite)}-এর কাছাকাছি (${primarySite.division} বিভাগ) উল্লেখযোগ্য স্থানসমূহ:\n${names}`
      : `Nearby heritage sites in ${primarySite.division} Division near ${formatBilingualPlaceName(primarySite)}:\n${names}`;
    return {
      payload: {
        answer,
        siteIds: list.map((p) => p.id),
        suggestions: [],
        intent,
        isEmergency: false,
        needsHuman: false,
      },
      dbSearched: true,
    };
  }

  // Direct site match / general tourism overview
  const exactMatch = sites.find((s) =>
    q.includes(s.name.toLowerCase()) ||
    q.includes(s.id.replace(/-/g, ' ')) ||
    (s.nameBn && q.includes(s.nameBn))
  );

  if (exactMatch) {
    const answer = lang === 'bn'
      ? `${formatBilingualPlaceName(exactMatch)} (${exactMatch.district}, ${exactMatch.division}):\n• পরিচিতি: ${exactMatch.summary}\n• ঠিকানা: ${exactMatch.address}\n• উপযুক্ত সময়: ${exactMatch.bestTime}\n• প্রবেশ ফি ও সময়সূচি: ${exactMatch.entryFee || UNKNOWN}`
      : `${formatBilingualPlaceName(exactMatch)} (${exactMatch.district}, ${exactMatch.division}):\n• Overview: ${exactMatch.summary}\n• Address: ${exactMatch.address}\n• Best time: ${exactMatch.bestTime}\n• Entry fee & hours: ${exactMatch.entryFee || UNKNOWN}`;
    return {
      payload: {
        answer,
        siteIds: [exactMatch.id],
        suggestions: lang === 'bn'
          ? ['কাছাকাছি স্থানগুলো কী?', 'কাছাকাছি হোটেল দেখাও', 'খরচ কত হতে পারে?']
          : ['What about nearby places?', 'Show nearby stays', 'How much does it cost?'],
        intent,
        isEmergency: false,
        needsHuman: false,
      },
      dbSearched: true,
    };
  }

  // Multi-site list response
  const top = sites.slice(0, 4);
  const bullets = top.map((p) => `• ${formatBilingualPlaceName(p)} (${p.district}) — ${p.summary}`).join('\n');
  const answer = lang === 'bn'
    ? `বাংলাদেশের ঐতিহ্য ডাটাবেস থেকে প্রাপ্ত প্রাসঙ্গিক স্থানসমূহ:\n${bullets}`
    : `Here are relevant Bangladesh heritage sites from our database:\n${bullets}`;

  return {
    payload: {
      answer,
      siteIds: top.map((p) => p.id),
      suggestions: lang === 'bn'
        ? ['আহসান মঞ্জিল সম্পর্কে বলো', 'কাছাকাছি হোটেল দেখাও']
        : ['Tell me about Ahsan Manzil', 'Show nearby stays'],
      intent,
      isEmergency: false,
      needsHuman: false,
    },
    dbSearched: true,
  };
}

// ---------- 5. Public Service Entrypoint ----------
export async function sendChatMessage({ message, chatLangPref = 'en', siteLang = 'en', history = [], userEmail = 'guest', simulateFailure = false }) {
  const effectiveLang = resolveEffectiveLanguage(chatLangPref, message, siteLang);
  const { intent, isEmergency } = classifyMessage(message, history);

  // Fast local handling for greeting / off_topic / emergency / human support without searching DB
  if (intent === 'greeting' || intent === 'off_topic' || intent === 'needs_human') {
    const local = runRuleBasedAssistant({ message, language: effectiveLang, history });
    return mockResponse(
      { ...local.payload, isFallback: false, effectiveLang },
      { mode: 'rule-direct', intent, dbSearched: false, userKey: userEmail || 'guest' }
    );
  }

  if (!USE_MOCKS) {
    try {
      const recentContext = (Array.isArray(history) ? history : []).slice(-6).map((m) => ({
        role: m.role,
        text: m.text,
        siteIds: m.siteIds || [],
      }));
      const retrieved = retrieveRelevantRecords(message);

      const res = await api.post('/ai/chat', {
        message,
        languagePreference: chatLangPref,
        effectiveLanguage: effectiveLang,
        intent,
        history: recentContext,
        contextRecords: {
          sites: retrieved.sites.map((s) => ({
            id: s.id, name: s.name, nameBn: s.nameBn, district: s.district,
            division: s.division, summary: s.summary, address: s.address,
            bestTime: s.bestTime, entryFee: s.entryFee, hours: s.hours,
          })),
          hotels: retrieved.hotels.map((h) => ({ id: h.id, name: h.name, area: h.area, district: h.district, priceHint: h.priceHint, sample: h.sample })),
          guides: retrieved.guides.map((g) => ({ id: g.id, name: g.name, district: g.district, languages: g.languages, feePerDay: g.feePerDay, sample: g.sample })),
        },
      });

      const validated = validateAiPayload(res.data?.data);
      if (validated) {
        return {
          success: true,
          data: { ...validated, intent, isEmergency, needsHuman: false, isFallback: false, effectiveLang },
          meta: { mode: 'ai', intent, dbSearched: true, ...(res.data?.meta || {}) },
        };
      }
      throw new Error('Malformed AI response');
    } catch {
      // Fall back to rule-based assistant on any AI/network failure
      const fallback = runRuleBasedAssistant({ message, language: effectiveLang, history });
      return {
        success: true,
        data: { ...fallback.payload, isFallback: true, effectiveLang },
        meta: { mode: 'rule', fallback: true, intent, dbSearched: fallback.dbSearched },
      };
    }
  }

  // Mock mode: simulate optional failure to verify rule-based fallback
  if (simulateFailure) {
    const fallback = runRuleBasedAssistant({ message, language: effectiveLang, history });
    return mockResponse(
      { ...fallback.payload, isFallback: true, effectiveLang },
      { mode: 'rule', fallback: true, intent, dbSearched: fallback.dbSearched }
    );
  }

  const local = runRuleBasedAssistant({ message, language: effectiveLang, history });
  return mockResponse(
    { ...local.payload, isFallback: false, effectiveLang },
    { mode: 'mock-ai', intent, dbSearched: local.dbSearched, userKey: userEmail || 'guest' }
  );
}

export function getPlaceByIdSync(id) {
  return placesMock.data.find((p) => p.id === id) || null;
}
