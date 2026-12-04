// =========================================================
// userService — auth, favourites, reviews, community posts
// Real API:
//   POST /auth/login  POST /auth/register  POST /auth/logout
//   GET/POST/DELETE /favourites
//   GET /reviews?targetId   POST /reviews
//   GET /community   POST /community
// Mock: everything lives in localStorage. NO seeded reviews or ratings.
// =========================================================
import { USE_MOCKS, request, mockResponse, mockError } from './api.js';
import { readJSON, writeJSON, makeId } from '../utils/storage.js';
import communityMock from '../mocks/community.json'; // TEMPORARY MOCK DATA

// ---------- Auth (demo only, not secure) ----------
export async function login({ email, password }) {
  if (!USE_MOCKS) return request('post', '/auth/login', { body: { email, password } });
  const users = readJSON('wh_users', []);
  let user = users.find((u) => u.email === email.toLowerCase());
  // Demo: any email signs in. Emails containing "admin" get the admin role.
  if (!user) user = { email: email.toLowerCase(), name: email.split('@')[0], role: email.includes('admin') ? 'admin' : 'user' };
  writeJSON('wh_session', user);
  try { localStorage.setItem('wh_token', 'mock-token'); } catch (e) {}
  return mockResponse(user);
}

export async function register({ name, email, password }) {
  if (!USE_MOCKS) return request('post', '/auth/register', { body: { name, email, password } });
  const users = readJSON('wh_users', []);
  if (users.some((u) => u.email === email.toLowerCase())) return mockError('An account with this email already exists. Please sign in.', 409);
  const user = { name, email: email.toLowerCase(), role: email.includes('admin') ? 'admin' : 'user' };
  users.push(user);
  writeJSON('wh_users', users);
  writeJSON('wh_session', user);
  return mockResponse(user);
}

export function currentSession() { return readJSON('wh_session', null); }
export function logout() {
  try { localStorage.removeItem('wh_session'); localStorage.removeItem('wh_token'); } catch (e) {}
}

// ---------- Chat Language Preference ----------
const chatLangKey = (email) => `wh_chat_lang_${email ? email.toLowerCase() : 'guest'}`;

export function getSavedChatLanguagePref(email) {
  const saved = readJSON(chatLangKey(email), null);
  if (saved === 'en' || saved === 'bn' || saved === 'auto') return saved;
  return null;
}

export async function updateChatLanguagePref(email, pref) {
  const valid = ['en', 'bn', 'auto'].includes(pref) ? pref : 'en';
  writeJSON(chatLangKey(email), valid);
  if (email) {
    // Also update stored user profile in mock mode
    const users = readJSON('wh_users', []);
    const idx = users.findIndex((u) => u.email === email.toLowerCase());
    if (idx !== -1) {
      users[idx].chatLanguage = valid;
      writeJSON('wh_users', users);
    }
    const sess = currentSession();
    if (sess && sess.email === email.toLowerCase()) {
      writeJSON('wh_session', { ...sess, chatLanguage: valid });
    }
  }
  if (!USE_MOCKS && email) {
    return request('patch', '/users/me/preferences', { body: { chatLanguage: valid } });
  }
  return mockResponse({ chatLanguage: valid });
}

// ---------- Favourites ----------
const favKey = (email) => `wh_favs_${email || 'guest'}`;
export async function listFavourites(email) {
  if (!USE_MOCKS) return request('get', '/favourites');
  return mockResponse(readJSON(favKey(email), []));
}
export async function toggleFavourite(email, placeId) {
  if (!USE_MOCKS) return request('post', '/favourites/toggle', { body: { placeId } });
  const favs = readJSON(favKey(email), []);
  const next = favs.includes(placeId) ? favs.filter((x) => x !== placeId) : [...favs, placeId];
  writeJSON(favKey(email), next);
  return mockResponse(next);
}

// ---------- Reviews (only real user-submitted ones) ----------
export async function listReviews(targetId) {
  if (!USE_MOCKS) return request('get', '/reviews', { params: { targetId } });
  const rows = readJSON('wh_reviews', []).filter((r) => r.targetId === targetId);
  return mockResponse(rows, { total: rows.length });
}
export async function addReview(review) {
  if (!USE_MOCKS) return request('post', '/reviews', { body: review });
  const all = readJSON('wh_reviews', []);
  const rec = { ...review, id: makeId('rv'), createdAt: new Date().toISOString() };
  all.unshift(rec);
  writeJSON('wh_reviews', all);
  return mockResponse(rec);
}

// ---------- Community ----------
export async function listCommunity() {
  if (!USE_MOCKS) return request('get', '/community');
  const local = readJSON('wh_community', []);
  return mockResponse([...local, ...communityMock.data]);
}
export async function addCommunityPost(post) {
  if (!USE_MOCKS) return request('post', '/community', { body: post });
  const all = readJSON('wh_community', []);
  const rec = { ...post, id: makeId('cp'), status: 'Pending review', createdAt: new Date().toISOString().slice(0, 10) };
  all.unshift(rec);
  writeJSON('wh_community', all);
  return mockResponse(rec);
}
