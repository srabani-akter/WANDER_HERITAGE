// =========================================================
// App configuration
// ---------------------------------------------------------
// USE_MOCKS = true  -> services read TEMPORARY MOCK DATA from src/mocks
// USE_MOCKS = false -> services call the real backend via axios (baseURL /api)
// The real API must answer every request with: { success, data, meta }
// =========================================================
export const USE_MOCKS = true;

export const API_BASE_URL = '/api';

// Fake network delay for mocks so loading states are visible.
export const MOCK_DELAY_MS = 350;

// Shown wherever a value is unknown. Never invent fees, hours, ratings or distances.
export const UNKNOWN = 'Check local guidance';

// Heritage Sites list page size.
export const PAGE_SIZE = 9;

// Map defaults (centre of Bangladesh).
export const BD_CENTER = [23.7, 90.4];
export const BD_ZOOM = 7;
