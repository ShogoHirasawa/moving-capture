"use client";

import Link from "next/link";
import { useI18n } from "@/hooks/useI18n";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";

export default function Home() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col flex-1 min-h-screen-safe bg-black">
      <header className="flex items-center justify-end p-4 safe-area-top">
        <LanguageSwitcher />
      </header>

      <main className="flex flex-col flex-1 items-center justify-center px-8 pb-20">
        {/* App icon */}
        <div className="w-20 h-20 rounded-[22px] bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center mb-8 shadow-lg shadow-blue-500/20">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </div>

        <h1 className="text-3xl font-bold text-center text-white tracking-tight mb-2">
          {t("top.title")}
        </h1>
        <p className="text-[15px] text-zinc-400 text-center mb-1">
          {t("top.subtitle")}
        </p>
        <p className="text-[13px] text-zinc-500 text-center max-w-[280px] leading-relaxed mb-12">
          {t("top.description")}
        </p>

        <Link
          href="/capture"
          className="w-full max-w-[280px] py-[14px] bg-[var(--accent)] text-white text-[17px] font-semibold rounded-2xl text-center hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-all"
        >
          {t("top.start_button")}
        </Link>
      </main>
    </div>
  );
}
