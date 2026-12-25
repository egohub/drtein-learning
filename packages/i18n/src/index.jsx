import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const LANGUAGES = ['my', 'en'];
export const DEFAULT_LANGUAGE = 'my';
const STORAGE_KEY = 'drtein.lang';

const I18nContext = createContext(null);

function readStoredLanguage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.includes(stored) ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

// Chrome ships without Burmese number data and silently writes 0-9, so the digits are mapped here.
const localDigits = (text, lang) =>
  lang === 'my' ? text.replace(/\d/g, (d) => String.fromCharCode(0x1040 + Number(d))) : text;

const lookup = (dictionary, key) => key.split('.').reduce((node, part) => node?.[part], dictionary);

/** `messages` is { my: {...}, en: {...} }, so each app brings its own translation files. */
export function I18nProvider({ messages, children }) {
  const [lang, setLangState] = useState(readStoredLanguage);

  const setLang = useCallback((next) => {
    if (!LANGUAGES.includes(next)) return;
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private browsing can refuse storage. The choice then lasts for this visit only.
    }
  }, []);

  const value = useMemo(() => {
    const formatNumber = (n, options) => localDigits(new Intl.NumberFormat('en-US', options).format(n), lang);

    /** Interface text. Numbers passed as variables are written in the active language's digits. */
    const t = (key, vars) => {
      const text = lookup(messages[lang], key) ?? lookup(messages[DEFAULT_LANGUAGE], key) ?? key;
      if (typeof text !== 'string' || !vars) return text;
      return text.replace(/\{(\w+)\}/g, (match, name) => {
        const v = vars[name];
        if (v === undefined) return match;
        return typeof v === 'number' ? formatNumber(v) : v;
      });
    };

    /** Bilingual content from data: { my, en }. */
    const pick = (field) => (field && typeof field === 'object' ? (field[lang] ?? field[DEFAULT_LANGUAGE]) : field);

    const formatPrice = (mmk) => (lang === 'my' ? `${formatNumber(mmk)} ကျပ်` : `${formatNumber(mmk)} MMK`);

    /** Seconds to m:ss in the active digits. */
    const formatClock = (seconds) => {
      const s = Math.floor(seconds);
      return `${formatNumber(Math.floor(s / 60))}:${formatNumber(s % 60, { minimumIntegerDigits: 2 })}`;
    };

    /** Numeric for Burmese, because Chrome has no Burmese month names either. */
    const formatDate = (iso) => {
      const date = new Date(iso);
      if (lang !== 'my') return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
      return localDigits([date.getDate(), date.getMonth() + 1, date.getFullYear()].map((n) => String(n).padStart(2, '0')).join('-'), lang);
    };

    const formatTime = (iso) => {
      const date = new Date(iso);
      return localDigits(`${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`, lang);
    };

    return { lang, setLang, t, pick, formatNumber, formatPrice, formatClock, formatDate, formatTime };
  }, [lang, setLang, messages]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>');
  return value;
}
