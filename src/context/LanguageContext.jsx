// =========================================================
// LanguageContext — Site language (EN/BN) + Chat language
// preference ('en' | 'bn' | 'auto') synchronized per rules.
// =========================================================
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { EN } from '../i18n/en.js';
import { BN } from '../i18n/bn.js';
import { readJSON, writeJSON } from '../utils/storage.js';
import { useAuth } from './AuthContext.jsx';
import { getSavedChatLanguagePref, updateChatLanguagePref } from '../services/userService.js';

const DICTS = { en: EN, bn: BN };
const LanguageCtx = createContext(null);

export function translateKey(key, lang = 'en') {
  const dict = DICTS[lang] || EN;
  const parts = String(key).split('.');
  let cur = dict;
  for (const p of parts) {
    if (cur && Object.prototype.hasOwnProperty.call(cur, p)) cur = cur[p];
    else { cur = null; break; }
  }
  if (cur !== null && cur !== undefined) return cur;

  let fb = EN;
  for (const p of parts) {
    if (fb && Object.prototype.hasOwnProperty.call(fb, p)) fb = fb[p];
    else return key;
  }
  return fb ?? key;
}

export function LanguageProvider({ children }) {
  const { user } = useAuth();
  const userEmail = user?.email || null;

  const [siteLang, setSiteLangState] = useState(() => {
    const saved = readJSON('wh_site_lang', 'en');
    return saved === 'bn' ? 'bn' : 'en';
  });

  const [chatLangPref, setChatLangPrefState] = useState(() => {
    const saved = getSavedChatLanguagePref(userEmail);
    if (saved) return saved;
    const savedSite = readJSON('wh_site_lang', 'en');
    return savedSite === 'bn' ? 'bn' : 'en';
  });

  // Restore saved preference when user signs in/out without unexpectedly overwriting
  useEffect(() => {
    const saved = getSavedChatLanguagePref(userEmail);
    if (saved) {
      setChatLangPrefState(saved);
    } else if (user?.chatLanguage && ['en', 'bn', 'auto'].includes(user.chatLanguage)) {
      setChatLangPrefState(user.chatLanguage);
    }
  }, [userEmail, user?.chatLanguage]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', siteLang);
  }, [siteLang]);

  // Website toggle: if chat preference is NOT 'auto', sync chat preference to new siteLang;
  // if chat preference IS 'auto', preserve 'auto'.
  const setSiteLang = useCallback((nextLang) => {
    const normalized = nextLang === 'bn' ? 'bn' : 'en';
    setSiteLangState(normalized);
    writeJSON('wh_site_lang', normalized);

    setChatLangPrefState((prevPref) => {
      if (prevPref === 'auto') return 'auto';
      updateChatLanguagePref(userEmail, normalized).catch(() => {});
      return normalized;
    });
  }, [userEmail]);

  const toggleSiteLang = useCallback(() => {
    setSiteLang(siteLang === 'en' ? 'bn' : 'en');
  }, [siteLang, setSiteLang]);

  // Manual chat language change (in chat header or dashboard)
  const setChatLangPref = useCallback((pref) => {
    const valid = ['en', 'bn', 'auto'].includes(pref) ? pref : 'en';
    setChatLangPrefState(valid);
    updateChatLanguagePref(userEmail, valid).catch(() => {});
  }, [userEmail]);

  // Effective UI language for chatbot chrome (when 'auto', mirrors siteLang until per-message detection)
  const chatUiLang = chatLangPref === 'auto' ? siteLang : chatLangPref;

  const t = useCallback((key, overrideLang) => translateKey(key, overrideLang || siteLang), [siteLang]);

  return (
    <LanguageCtx.Provider value={{
      siteLang,
      setSiteLang,
      toggleSiteLang,
      chatLangPref,
      setChatLangPref,
      chatUiLang,
      t,
    }}>
      {children}
    </LanguageCtx.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageCtx);
}
