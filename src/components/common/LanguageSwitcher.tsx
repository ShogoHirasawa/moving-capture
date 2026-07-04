"use client";

import { useI18n } from "@/hooks/useI18n";

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();

  return (
    <button
      onClick={() => setLocale(locale === "ja" ? "en" : "ja")}
      className="px-3 py-1.5 text-[13px] font-medium rounded-full glass-card text-white/70 hover:text-white transition-colors"
      aria-label="Switch language"
    >
      {locale === "ja" ? "EN" : "JP"}
    </button>
  );
}
