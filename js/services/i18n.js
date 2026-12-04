/**
 * Wander & Heritage — Bilingual Localization Engine (EN / BN)
 * Persists language selection in localStorage, updates <html lang>,
 * applies declarative data-i18n bindings, and emits 'wh:langchange'.
 */

import { EN } from '../i18n/en.js';
import { BN } from '../i18n/bn.js';

const LANG_KEY = 'wh_lang_v1';
const DICTIONARIES = { en: EN, bn: BN };

export function getLanguage() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'bn' || saved === 'en') return saved;
  } catch (e) {}
  return 'en';
}

export function setLanguage(lang) {
  const normalized = lang === 'bn' ? 'bn' : 'en';
  try {
    localStorage.setItem(LANG_KEY, normalized);
  } catch (e) {}

  document.documentElement.setAttribute('lang', normalized);
  applyDomTranslations(normalized);
  window.dispatchEvent(new CustomEvent('wh:langchange', { detail: { lang: normalized } }));
  return normalized;
}

export function toggleLanguage() {
  return setLanguage(getLanguage() === 'en' ? 'bn' : 'en');
}

/**
 * Resolve dot-notation key e.g. t('nav.home')
 */
export function t(key, lang = getLanguage()) {
  const dict = DICTIONARIES[lang] || EN;
  const parts = String(key).split('.');
  let cur = dict;
  for (const p of parts) {
    if (cur && Object.prototype.hasOwnProperty.call(cur, p)) {
      cur = cur[p];
    } else {
      cur = null;
      break;
    }
  }
  if (cur !== null && cur !== undefined) return cur;

  // Fallback to EN
  let enCur = EN;
  for (const p of parts) {
    if (enCur && Object.prototype.hasOwnProperty.call(enCur, p)) {
      enCur = enCur[p];
    } else {
      return key;
    }
  }
  return enCur ?? key;
}

/**
 * Helper for destination / guide / hotel names preserving Bengali heritage names
 */
export function getLocalizedName(item, lang = getLanguage()) {
  if (!item) return '';
  if (lang === 'bn') {
    return item.nameBn || item.titleBn || item.name || item.title || '';
  }
  return item.name || item.title || '';
}

const DIVISION_BN = {
  Dhaka: 'ঢাকা',
  Chattogram: 'চট্টগ্রাম',
  Rajshahi: 'রাজশাহী',
  Khulna: 'খুলনা',
  Barishal: 'বরিশাল',
  Sylhet: 'সিলেট',
  Rangpur: 'রংপুর',
  Mymensingh: 'ময়মনসিংহ'
};

const SECTOR_BN = {
  'sea-coastal': 'সমুদ্র ও উপকূলীয় অবকাশ',
  'hill-nature': 'পাহাড় ও প্রকৃতি',
  'historical-heritage': 'ঐতিহাসিক ও সাংস্কৃতিক ঐতিহ্য'
};

export function localizeDivision(div, lang = getLanguage()) {
  if (!div) return '';
  return lang === 'bn' ? (DIVISION_BN[div] || div) : div;
}

export function localizeSector(sectorId, fallbackTitle = '', lang = getLanguage()) {
  if (lang === 'bn') {
    return SECTOR_BN[sectorId] || fallbackTitle;
  }
  return fallbackTitle || sectorId;
}

/**
 * Apply declarative translations to DOM elements carrying data-i18n attributes
 */
export function applyDomTranslations(lang = getLanguage()) {
  document.documentElement.setAttribute('lang', lang);

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const val = t(el.getAttribute('data-i18n'), lang);
    if (typeof val === 'string') {
      el.textContent = val;
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const val = t(el.getAttribute('data-i18n-placeholder'), lang);
    if (typeof val === 'string') {
      el.setAttribute('placeholder', val);
    }
  });

  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const val = t(el.getAttribute('data-i18n-title'), lang);
    if (typeof val === 'string') {
      el.setAttribute('title', val);
    }
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const val = t(el.getAttribute('data-i18n-aria'), lang);
    if (typeof val === 'string') {
      el.setAttribute('aria-label', val);
    }
  });
}

// Initialize document lang immediately on script load
document.documentElement.setAttribute('lang', getLanguage());
