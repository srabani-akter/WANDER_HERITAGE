// =========================================================
// placesService — heritage sites
// Real API:  GET /places?q&category&division&district&period&verified&sort&page&pageSize
//            GET /places/:id
// =========================================================
import { USE_MOCKS, request, mockResponse, mockError } from './api.js';
import placesMock from '../mocks/places.json'; // TEMPORARY MOCK DATA
import { PAGE_SIZE } from '../config.js';

const PERIOD_ORDER = { ancient: 0, sultanate: 1, mughal: 2, colonial: 3 };

/** Filter, sort and paginate places. Returns { success, data, meta:{ total, page, pageSize, totalPages } } */
export async function listPlaces(filters = {}) {
  if (!USE_MOCKS) return request('get', '/places', { params: filters });

  const { q = '', category = '', division = '', district = '', period = '', verified = false, sort = 'name-asc' } = filters;
  const page = Math.max(1, Number(filters.page) || 1);
  const pageSize = Number(filters.pageSize) || PAGE_SIZE;
  const needle = q.trim().toLowerCase();

  let rows = placesMock.data.filter((p) => {
    if (needle && !(`${p.name} ${p.nameBn} ${p.district} ${p.division} ${p.summary}`.toLowerCase().includes(needle))) return false;
    if (category && p.category !== category) return false;
    if (division && p.division !== division) return false;
    if (district && p.district !== district) return false;
    if (period && p.period !== period) return false;
    if (verified && !p.verified) return false;
    return true;
  });

  // Only sorts we can do honestly — no rating/popularity sorts without real data.
  const sorters = {
    'name-asc': (a, b) => a.name.localeCompare(b.name),
    'name-desc': (a, b) => b.name.localeCompare(a.name),
    'division': (a, b) => a.division.localeCompare(b.division) || a.name.localeCompare(b.name),
    'period-old': (a, b) => PERIOD_ORDER[a.period] - PERIOD_ORDER[b.period] || a.name.localeCompare(b.name),
    'period-new': (a, b) => PERIOD_ORDER[b.period] - PERIOD_ORDER[a.period] || a.name.localeCompare(b.name),
  };
  rows.sort(sorters[sort] || sorters['name-asc']);

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  return mockResponse(rows.slice(start, start + pageSize), { total, page, pageSize, totalPages });
}

/** All places (used by map, planner, AI). */
export async function listAllPlaces() {
  if (!USE_MOCKS) return request('get', '/places', { params: { pageSize: 1000 } });
  return mockResponse(placesMock.data, { total: placesMock.data.length });
}

/** Featured places for the home page (verified first). */
export async function listFeaturedPlaces(limit = 6) {
  if (!USE_MOCKS) return request('get', '/places/featured', { params: { limit } });
  const ids = ['sixty-dome-mosque', 'paharpur', 'lalbagh-fort', 'kantajew-temple', 'ahsan-manzil', 'panam-city'];
  const rows = ids.map((id) => placesMock.data.find((p) => p.id === id)).filter(Boolean).slice(0, limit);
  return mockResponse(rows, { total: rows.length });
}

export async function getPlace(id) {
  if (!USE_MOCKS) return request('get', `/places/${id}`);
  const place = placesMock.data.find((p) => p.id === id);
  return place ? mockResponse(place) : mockError('We could not find this heritage site.', 404);
}

/** Small synchronous lookup for names inside other mock services. */
export function placeNameSync(id) {
  const p = placesMock.data.find((x) => x.id === id);
  return p ? p.name : id;
}
