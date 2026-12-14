"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getDictionary } from "@/lib/i18n";
import {
  DEFAULT_LOCALE,
  getLanguageOption,
  isValidLocale,
  type LocaleCode,
} from "@/lib/i18n/languages";
import type { TranslationDictionary } from "@/lib/i18n/types";

const STORAGE_KEY = "schemely_locale";

interface I18nContextValue {
  locale: LocaleCode;
  setLocale: (next: LocaleCode) => void;
  t: TranslationDictionary;
  bcp47: string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: getDictionary(DEFAULT_LOCALE),
  bcp47: "en-IN",
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>(DEFAULT_LOCALE);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      try {
        fetch("/service/health", { cache: "no-store" }).catch(() => null);
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (isValidLocale(saved)) {
          setLocaleState(saved);
          document.documentElement.lang = getLanguageOption(saved).bcp47;
        }
      } catch {
        // Ignore storage failures in restricted contexts
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const setLocale = useCallback((next: LocaleCode) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.cookie = `${STORAGE_KEY}=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = getLanguageOption(next).bcp47;
    } catch {
      // Ignore storage failures
    }
  }, []);

  const value = useMemo<I18nContextValue>(() => {
    return {
      locale,
      setLocale,
      t: getDictionary(locale),
      bcp47: getLanguageOption(locale).bcp47,
    };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
