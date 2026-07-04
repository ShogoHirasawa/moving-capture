"use client";

import Image from "next/image";
import { useI18n } from "@/hooks/useI18n";

type CalibrationStepProps = {
  onCalibrate: () => void;
};

export function CalibrationStep({ onCalibrate }: CalibrationStepProps) {
  const { t } = useI18n();

  return (
    <div className="relative z-10 flex flex-col flex-1 items-center justify-center px-6">
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 flex flex-col items-center max-w-sm w-full">
        <div className="mb-6">
          <Image
            src="/images/calibration-guide.png"
            alt="Calibration guide"
            width={527}
            height={473}
            className="w-[200px] h-auto"
            priority
          />
        </div>

        <div className="glass-card rounded-2xl p-5 mb-6 w-full">
          <h2 className="text-[17px] text-white font-semibold text-center mb-4">
            {t("calibration.title")}
          </h2>
          <div className="space-y-3">
            <StepRow icon="🧍" text={t("calibration.step1")} />
            <StepRow icon="📱" text={t("calibration.step2")} />
            <StepRow icon="🧱" text={t("calibration.step3")} />
          </div>
        </div>

        <button
          onClick={onCalibrate}
          className="w-full py-[14px] bg-white text-black text-[17px] font-semibold rounded-2xl active:scale-[0.98] transition-all"
        >
          {t("calibration.start_button")}
        </button>
      </div>
    </div>
  );
}

function StepRow({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-base leading-none">{icon}</span>
      <p className="text-[13px] text-white/70 leading-snug">{text}</p>
    </div>
  );
}
