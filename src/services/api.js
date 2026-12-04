// =========================================================
// api.js — the single doorway for all data.
// Every service file uses `request()` (real backend) or
// `mockResponse()` (TEMPORARY MOCK DATA) depending on USE_MOCKS.
// Both return the same shape: { success, data, meta }.
// =========================================================
import axios from 'axios';
import { USE_MOCKS, API_BASE_URL, MOCK_DELAY_MS } from '../config.js';

export { USE_MOCKS };

// Shared axios instance for the real backend.
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach a token if the user is signed in (backend can ignore it until auth exists).
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('wh_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (e) { /* storage unavailable */ }
  return config;
});

/**
 * Call the real API and check the { success, data, meta } envelope.
 * @returns {Promise<{success:boolean,data:any,meta:object}>}
 */
export async function request(method, url, { params, body } = {}) {
  const res = await api.request({ method, url, params, data: body });
  const payload = res.data;
  if (!payload || payload.success !== true) {
    throw new Error((payload && payload.message) || 'The server could not complete this request.');
  }
  return { success: true, data: payload.data, meta: payload.meta || {} };
}

/**
 * Wrap mock data in the same envelope, after a short delay.
 * Admins can turn on "Simulate API errors" to test error states.
 */
export function mockResponse(data, meta = {}) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldSimulateError()) {
        reject(new Error('Simulated network error. Turn this off in Admin → Developer tools.'));
        return;
      }
      resolve({ success: true, data: clone(data), meta: { source: 'mock', ...meta } });
    }, MOCK_DELAY_MS);
  });
}

/** Reject with a friendly error in the same way the real API would. */
export function mockError(message, status = 404) {
  return new Promise((_, reject) => {
    setTimeout(() => {
      const err = new Error(message);
      err.status = status;
      reject(err);
    }, MOCK_DELAY_MS);
  });
}

function shouldSimulateError() {
  try { return localStorage.getItem('wh_simulate_error') === '1'; } catch (e) { return false; }
}

// Deep copy so pages can't accidentally mutate the mock source.
function clone(v) { return v === undefined ? v : JSON.parse(JSON.stringify(v)); }
