// =========================================================
// aiService — trip suggestions
// Real API: POST /ai/suggestions -> { success, data:[...], meta:{ mode:'ai'|'rule' } }
// Mock: a transparent RULE-BASED scorer (labelled "Rule-based" in the UI).
// Cost figures are rough planning estimates built from the user's own
// budget, never real prices.
// =========================================================
import { USE_MOCKS, request, mockResponse } from './api.js';
import placesMock from '../mocks/places.json'; // TEMPORARY MOCK DATA
import { haversineKm, DIVISION_CENTRES, CATEGORY_LABELS, PERIOD_LABELS } from '../utils/format.js';

// Which interests match which categories (used for scoring).
const INTEREST_MAP = {
  Architecture: ['forts-palaces', 'mosques', 'temples', 'colonial'],
  History: ['archaeological', 'forts-palaces', 'colonial'],
  Photography: ['colonial', 'forts-palaces', 'temples'],
  'Religious sites': ['mosques', 'temples', 'shrines'],
  Museums: ['forts-palaces', 'archaeological', 'colonial'],
  Food: ['colonial', 'forts-palaces'],
  Crafts: ['colonial', 'temples'],
  Rivers: ['forts-palaces', 'colonial'],
};

/**
 * @param {{start:string,budget:number,category:string,days:number,visitors:number,interests:string[]}} input
 */
export async function getSuggestions(input) {
  if (!USE_MOCKS) return request('post', '/ai/suggestions', { body: input });

  const origin = DIVISION_CENTRES[input.start] || DIVISION_CENTRES.Dhaka;
  const scored = placesMock.data.map((p) => {
    let score = 0;
    const reasons = [];
    if (input.category && p.category === input.category) { score += 4; reasons.push(`matches your chosen category (${CATEGORY_LABELS[p.category]})`); }
    const matched = (input.interests || []).filter((i) => (INTEREST_MAP[i] || []).includes(p.category));
    if (matched.length) { score += matched.length * 1.5; reasons.push(`fits your interest in ${matched.join(', ').toLowerCase()}`); }
    // Prefer nearer sites for short trips (distance used only for ranking, never shown).
    const km = haversineKm(origin, [p.lat, p.lng]);
    const proximity = input.days <= 2 ? Math.max(0, 4 - km / 60) : Math.max(0, 2 - km / 200);
    score += proximity;
    if (p.division === input.start) reasons.push(`is in ${p.division} division, close to your start`);
    if (p.verified) { score += 0.5; reasons.push('has verified details'); }
    return { place: p, score, reasons };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 3);

  // Split the user's budget evenly as a planning guide.
  const perSuggestion = Math.round(input.budget);
  const data = top.map(({ place, reasons }, i) => ({
    id: `${place.id}-${i}`,
    placeId: place.id,
    title: place.name,
    image: place.images[0],
    division: place.division,
    district: place.district,
    period: PERIOD_LABELS[place.period],
    durationDays: Math.max(1, Math.min(input.days, place.division === input.start ? 1 : 2)),
    estimatedCost: perSuggestion,
    costNote: 'Within your stated budget — an estimate only. Use the Cost Calculator for a breakdown.',
    reason: reasons.length ? `Suggested because it ${reasons.slice(0, 3).join(', ')}.` : 'A well-documented heritage site worth considering.',
  }));

  return mockResponse(data, { mode: 'rule' });
}
