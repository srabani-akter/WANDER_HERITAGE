// =========================================================
// hotelsService — SAMPLE hotels (no real prices or ratings)
// Real API: GET /hotels?q&division&placeId   GET /hotels/:id
// =========================================================
import { USE_MOCKS, request, mockResponse, mockError } from './api.js';
import hotelsMock from '../mocks/hotels.json'; // TEMPORARY MOCK DATA

export async function listHotels(filters = {}) {
  if (!USE_MOCKS) return request('get', '/hotels', { params: filters });
  const { q = '', division = '', placeId = '', limit } = filters;
  const needle = q.trim().toLowerCase();
  let rows = hotelsMock.data.filter((h) => {
    if (needle && !`${h.name} ${h.area} ${h.district}`.toLowerCase().includes(needle)) return false;
    if (division && h.division !== division) return false;
    if (placeId && !h.nearPlaces.includes(placeId)) return false;
    return true;
  });
  rows.sort((a, b) => a.name.localeCompare(b.name));
  const total = rows.length;
  if (limit) rows = rows.slice(0, limit);
  return mockResponse(rows, { total });
}

export async function getHotel(id) {
  if (!USE_MOCKS) return request('get', `/hotels/${id}`);
  const h = hotelsMock.data.find((x) => x.id === id);
  return h ? mockResponse(h) : mockError('We could not find this hotel.', 404);
}
