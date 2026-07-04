"use client";

import Image from "next/image";
import { useI18n } from "@/hooks/useI18n";

type ScanOnboardingProps = {
  onStart: () => void;
};

export function ScanOnboarding({ onStart }: ScanOnboardingProps) {
  const { t } = useI18n();

  return (
    <div className="relative z-10 flex flex-col flex-1 min-h-screen-safe items-center justify-center px-6">
      <div className="absolute inset-0 bg-black/90" />

      <div className="relative z-10 flex flex-col items-center max-w-sm w-full">
        <div className="mb-8">
          <Image
            src="/images/scan-360-guide.png"
            alt="360° scan guide"
            width={500}
            height={500}
            className="w-[180px] h-auto"
            priority
          />
        </div>

        <div className="w-full space-y-3 mb-10">
          <StepRow number={1} text={t("onboarding.step1")} />
          <StepRow number={2} text={t("onboarding.step2")} />
          <StepRow number={3} text={t("onboarding.step3")} />
        </div>

        <button
          onClick={onStart}
          className="w-full py-[14px] bg-[var(--accent)] text-white text-[17px] font-semibold rounded-2xl hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-all"
        >
          {t("onboarding.start_button")}
        </button>
      </div>
    </div>
  );
}

function StepRow({ number, text }: { number: number; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center mt-0.5">
        <span className="text-[11px] text-white/60 font-semibold">{number}</span>
      </div>
      <p className="text-[14px] text-white/80 leading-relaxed">{text}</p>
    </div>
  );
}
