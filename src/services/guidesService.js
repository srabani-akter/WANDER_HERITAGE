// =========================================================
// guidesService — SAMPLE guides (neutral avatars, no fees/ratings)
// Real API: GET /guides?q&division&placeId&language   GET /guides/:id
// =========================================================
import { USE_MOCKS, request, mockResponse, mockError } from './api.js';
import guidesMock from '../mocks/guides.json'; // TEMPORARY MOCK DATA

export async function listGuides(filters = {}) {
  if (!USE_MOCKS) return request('get', '/guides', { params: filters });
  const { q = '', division = '', placeId = '', language = '', limit } = filters;
  const needle = q.trim().toLowerCase();
  let rows = guidesMock.data.filter((g) => {
    if (needle && !`${g.name} ${g.specialties.join(' ')} ${g.district}`.toLowerCase().includes(needle)) return false;
    if (division && g.division !== division) return false;
    if (placeId && !g.places.includes(placeId)) return false;
    if (language && !g.languages.includes(language)) return false;
    return true;
  });
  const total = rows.length;
  if (limit) rows = rows.slice(0, limit);
  return mockResponse(rows, { total });
}

export async function getGuide(id) {
  if (!USE_MOCKS) return request('get', `/guides/${id}`);
  const g = guidesMock.data.find((x) => x.id === id);
  return g ? mockResponse(g) : mockError('We could not find this guide.', 404);
}
