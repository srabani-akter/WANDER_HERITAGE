// =========================================================
// bookingService — booking REQUESTS only (no payment)
// Statuses: Pending | Confirmed | Rejected | Cancelled
// Real API: POST /bookings   GET /bookings/mine   GET /bookings (admin)
//           PATCH /bookings/:id { status }
// Mock: stored in this browser's localStorage.
// =========================================================
import { USE_MOCKS, request, mockResponse, mockError } from './api.js';
import { readJSON, writeJSON, makeId } from '../utils/storage.js';

const KEY = 'wh_bookings';
export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Rejected', 'Cancelled'];

export async function createBookingRequest(payload) {
  if (!USE_MOCKS) return request('post', '/bookings', { body: payload });
  const all = readJSON(KEY, []);
  const record = { ...payload, id: makeId('bk'), status: 'Pending', createdAt: new Date().toISOString() };
  all.unshift(record);
  writeJSON(KEY, all);
  return mockResponse(record);
}

export async function listMyBookings(userEmail) {
  if (!USE_MOCKS) return request('get', '/bookings/mine');
  const rows = readJSON(KEY, []).filter((b) => b.userEmail === userEmail);
  return mockResponse(rows, { total: rows.length });
}

export async function listAllBookings() {
  if (!USE_MOCKS) return request('get', '/bookings');
  const rows = readJSON(KEY, []);
  return mockResponse(rows, { total: rows.length });
}

export async function updateBookingStatus(id, status) {
  if (!BOOKING_STATUSES.includes(status)) return mockError('Unknown status', 400);
  if (!USE_MOCKS) return request('patch', `/bookings/${id}`, { body: { status } });
  const all = readJSON(KEY, []);
  const idx = all.findIndex((b) => b.id === id);
  if (idx === -1) return mockError('Booking request not found', 404);
  all[idx] = { ...all[idx], status, updatedAt: new Date().toISOString() };
  writeJSON(KEY, all);
  return mockResponse(all[idx]);
}
