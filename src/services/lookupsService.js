// =========================================================
// lookupsService — filter options
// Real API: GET /lookups
// =========================================================
import { USE_MOCKS, request, mockResponse } from './api.js';
import lookupsMock from '../mocks/lookups.json'; // TEMPORARY MOCK DATA
import placesMock from '../mocks/places.json';   // TEMPORARY MOCK DATA

export async function getLookups() {
  if (!USE_MOCKS) return request('get', '/lookups');
  // Districts grouped by division, derived from the places we actually have.
  const districts = {};
  placesMock.data.forEach((p) => {
    districts[p.division] = districts[p.division] || [];
    if (!districts[p.division].includes(p.district)) districts[p.division].push(p.district);
  });
  Object.values(districts).forEach((list) => list.sort());
  return mockResponse({ ...lookupsMock.data, districts });
}
