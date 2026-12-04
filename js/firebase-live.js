/**
 * Wander & Heritage — Firebase bridge for the static HTML pages.
 *
 * Pages call getFirestoreApi(). It returns the Firestore functions,
 * or null when Firebase can't be used (no .env, offline, or the page
 * is served by `node server.js` instead of Vite). On null, pages keep
 * using their existing local demo data — nothing breaks.
 */

let apiPromise = null;

export function getFirestoreApi() {
  if (!apiPromise) {
    apiPromise = import('../src/firestoreApi.js')
      .then((api) => {
        if (!api.isFirebaseConfigured) {
          console.info('[Firebase] .env values not found — using local demo data.');
          return null;
        }
        return api;
      })
      .catch((err) => {
        console.info('[Firebase] Not available here — using local demo data.', err?.message || err);
        return null;
      });
  }
  return apiPromise;
}

// Posts from other people must never be able to inject HTML or scripts.
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

/** Escapes every text value inside an object/array (numbers stay numbers). */
export function escapeDeep(value) {
  if (typeof value === 'string') return escapeHtml(value);
  if (Array.isArray(value)) return value.map(escapeDeep);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, escapeDeep(v)]));
  }
  return value;
}

/** Turns Firebase error codes into a short, friendly message. */
export function describeFirebaseError(err) {
  const code = err?.code || '';
  if (code.includes('permission-denied')) return 'Permission denied by Firestore security rules.';
  if (code.includes('unavailable')) return 'Firestore is unreachable (offline?). Showing saved data.';
  if (code.includes('admin-restricted-operation') || code.includes('operation-not-allowed')) {
    return 'Sign-in method is not enabled in Firebase Authentication.';
  }
  return err?.message || 'Unknown Firebase error.';
}
