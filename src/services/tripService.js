// =========================================================
// tripService — user-built itineraries
// Real API: GET /trips   POST /trips   DELETE /trips/:id
// Mock: localStorage.
// =========================================================
import { USE_MOCKS, request, mockResponse } from './api.js';
import { readJSON, writeJSON, makeId } from '../utils/storage.js';

const KEY = 'wh_trips';

export async function listTrips() {
  if (!USE_MOCKS) return request('get', '/trips');
  const rows = readJSON(KEY, []);
  return mockResponse(rows, { total: rows.length });
}

export async function saveTrip(trip) {
  if (!USE_MOCKS) return request('post', '/trips', { body: trip });
  const all = readJSON(KEY, []);
  const rec = { ...trip, id: trip.id || makeId('trip'), savedAt: new Date().toISOString() };
  const idx = all.findIndex((t) => t.id === rec.id);
  if (idx >= 0) all[idx] = rec; else all.unshift(rec);
  writeJSON(KEY, all);
  return mockResponse(rec);
}

export async function deleteTrip(id) {
  if (!USE_MOCKS) return request('delete', `/trips/${id}`);
  writeJSON(KEY, readJSON(KEY, []).filter((t) => t.id !== id));
  return mockResponse({ id });
}

// Draft (unsaved) trip shared between pages, e.g. "Add to trip" on a place.
export function getDraft() { return readJSON('wh_trip_draft', { name: 'My heritage trip', days: [[]] }); }
export function setDraft(d) { writeJSON('wh_trip_draft', d); }
export function addPlaceToDraft(placeId) {
  const d = getDraft();
  if (!d.days.flat().includes(placeId)) d.days[d.days.length - 1].push(placeId);
  setDraft(d);
  return d;
}
