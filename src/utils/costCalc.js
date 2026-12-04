// =========================================================
// Cost calculator logic (pure functions — easy to test).
//   nights     = days - 1   (never below 0)
//   total      = transport + hotel × rooms × nights + guideFee × days
//                + food × visitors × days + other
//   perPerson  = total / visitors
// All values are in Bangladeshi Taka (৳). Estimates only.
// =========================================================

export const CALC_DEFAULTS = {
  days: 3, visitors: 2, rooms: 1,
  transport: 0, hotel: 0, guideFee: 0, food: 0, other: 0,
};

export const CALC_FIELDS = [
  { key: 'days', label: 'Trip length (days)', min: 1, max: 60, integer: true },
  { key: 'visitors', label: 'Visitors', min: 1, max: 100, integer: true },
  { key: 'rooms', label: 'Rooms', min: 0, max: 50, integer: true },
  { key: 'transport', label: 'Transport (total, ৳)', min: 0, max: 10000000, hint: 'Round-trip total for the group' },
  { key: 'hotel', label: 'Hotel per room per night (৳)', min: 0, max: 1000000 },
  { key: 'guideFee', label: 'Guide fee per day (৳)', min: 0, max: 1000000 },
  { key: 'food', label: 'Food per person per day (৳)', min: 0, max: 100000 },
  { key: 'other', label: 'Other costs (total, ৳)', min: 0, max: 10000000, hint: 'Entry fees, souvenirs, extras' },
];

/** Returns { key: message } for any invalid field. */
export function validateCalc(values) {
  const errors = {};
  CALC_FIELDS.forEach((f) => {
    const raw = values[f.key];
    if (raw === '' || raw === null || raw === undefined) { errors[f.key] = 'Required'; return; }
    const n = Number(raw);
    if (!isFinite(n)) errors[f.key] = 'Enter a number';
    else if (n < f.min) errors[f.key] = `Must be at least ${f.min}`;
    else if (n > f.max) errors[f.key] = `Must be ${f.max.toLocaleString('en-IN')} or less`;
    else if (f.integer && !Number.isInteger(n)) errors[f.key] = 'Use a whole number';
  });
  return errors;
}

/** Calculate the breakdown. Assumes values are valid. */
export function calculateCost(values) {
  const v = Object.fromEntries(Object.entries(values).map(([k, x]) => [k, Number(x) || 0]));
  const nights = Math.max(0, v.days - 1);
  const parts = {
    transport: v.transport,
    hotel: v.hotel * v.rooms * nights,
    guide: v.guideFee * v.days,
    food: v.food * v.visitors * v.days,
    other: v.other,
  };
  const total = parts.transport + parts.hotel + parts.guide + parts.food + parts.other;
  const perPerson = v.visitors > 0 ? total / v.visitors : 0;
  return { nights, parts, total, perPerson };
}
