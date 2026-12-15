import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  translate,
} from '../i18n/dictionary.js';
import { getContentBlock } from '../i18n/contentBlocks.js';

const STORAGE_KEY = 'extraspace_locale';
const LocaleContext = createContext(null);

function readStoredLocale() {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED_LOCALES.includes(stored)) return stored;
  } catch {
    /* ignore */
  }
  return DEFAULT_LOCALE;
}

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(readStoredLocale);

  const setLocale = useCallback((next) => {
    const value = SUPPORTED_LOCALES.includes(next) ? next : DEFAULT_LOCALE;
    setLocaleState(value);
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale === 'kk' ? 'kk' : 'ru';
    }
  }, [locale]);

  const t = useCallback(
    (key, fallback) => translate(locale, key, fallback),
    [locale],
  );

  const c = useCallback((key) => getContentBlock(key, locale), [locale]);

  const value = useMemo(
    () => ({
      locale,
      isKk: locale === 'kk',
      setLocale,
      t,
      c,
    }),
    [locale, setLocale, t, c],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used within LocaleProvider');
  }
  return ctx;
}
