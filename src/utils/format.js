// Formatting helpers.
import { UNKNOWN } from '../config.js';

// ৳ with Bangladeshi digit grouping (e.g. ৳1,25,000).
export function formatTaka(value) {
  const n = Number(value);
  if (!isFinite(n)) return '৳0';
  return '৳' + Math.round(n).toLocaleString('en-IN');
}

// Show a value or the standard unknown label.
export function orUnknown(value) {
  return value === null || value === undefined || value === '' ? UNKNOWN : value;
}

export function formatDate(iso) {
  if (!iso) return UNKNOWN;
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Labels for lookups without waiting on the API.
export const CATEGORY_LABELS = {
  archaeological: 'Archaeological',
  mosques: 'Mosques',
  temples: 'Temples',
  'forts-palaces': 'Forts & Palaces',
  colonial: 'Colonial',
  shrines: 'Shrines',
};
export const PERIOD_LABELS = {
  ancient: 'Ancient & Buddhist',
  sultanate: 'Sultanate',
  mughal: 'Mughal',
  colonial: 'Colonial',
};

// Rough distance (km) — used ONLY for ranking suggestions, never displayed.
export function haversineKm(a, b) {
  const R = 6371, toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]), dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Approximate centre of each division (for ranking only).
export const DIVISION_CENTRES = {
  Barishal: [22.70, 90.37], Chattogram: [22.36, 91.78], Dhaka: [23.81, 90.41], Khulna: [22.85, 89.54],
  Mymensingh: [24.75, 90.41], Rajshahi: [24.37, 88.60], Rangpur: [25.74, 89.28], Sylhet: [24.90, 91.87],
};
