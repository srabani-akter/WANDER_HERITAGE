/**
 * Wander & Heritage — Dark / Light Theme Manager
 * Light mode is the default. Persists preference in localStorage
 * and applies data-theme="dark" | "light" on <html>.
 */

const THEME_KEY = 'wh_theme_v1';

export function getTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch (e) {}
  return 'light';
}

export function applyTheme(theme) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', normalized);
  try {
    localStorage.setItem(THEME_KEY, normalized);
  } catch (e) {}
  window.dispatchEvent(new CustomEvent('wh:themechange', { detail: { theme: normalized } }));
  return normalized;
}

export function toggleTheme() {
  return applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

// Apply immediately on import to prevent flicker
document.documentElement.setAttribute('data-theme', getTheme());
