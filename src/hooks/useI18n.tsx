"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  ReactNode,
} from "react";
import ja from "@/locales/ja.json";
import en from "@/locales/en.json";

export type Locale = "ja" | "en";

type Translations = typeof ja;

const dictionaries: Record<Locale, Translations> = { ja, en };

type I18nContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextType | null>(null);

function getNestedValue(obj: unknown, path: string): string | undefined {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== "object") {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === "string" ? current : undefined;
}

// Simple external store for locale
let currentLocale: Locale = "ja";
const listeners = new Set<() => void>();

function getSnapshot(): Locale {
  return currentLocale;
}

function getServerSnapshot(): Locale {
  return "ja";
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setLocaleExternal(newLocale: Locale) {
  currentLocale = newLocale;
  if (typeof sessionStorage !== "undefined") {
    sessionStorage.setItem("locale", newLocale);
  }
  listeners.forEach((l) => l());
}

// Initialize from browser on first client-side access
let initialized = false;
function initLocale() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const stored = sessionStorage.getItem("locale");
  if (stored === "ja" || stored === "en") {
    currentLocale = stored;
  } else {
    currentLocale = navigator.language.startsWith("ja") ? "ja" : "en";
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  initLocale();
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleExternal(newLocale);
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const dict = dictionaries[locale];
      let value = getNestedValue(dict, key);
      if (value === undefined) {
        return key;
      }
      if (params) {
        for (const [paramKey, paramValue] of Object.entries(params)) {
          value = value.replace(`{${paramKey}}`, String(paramValue));
        }
      }
      return value;
    },
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

// Fallback for when used outside I18nProvider (e.g., during SSR/prerendering)
const fallbackT = (key: string): string => {
  const value = getNestedValue(dictionaries.ja, key);
  return value ?? key;
};

const fallbackContext: I18nContextType = {
  locale: "ja",
  setLocale: () => {},
  t: fallbackT,
};

export function useI18n(): I18nContextType {
  const context = useContext(I18nContext);
  if (!context) {
    return fallbackContext;
  }
  return context;
}
