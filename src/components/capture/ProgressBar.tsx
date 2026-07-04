"use client";

import { useI18n } from "@/hooks/useI18n";

type ProgressBarProps = {
  current: number;
  total: number;
  currentCorner?: number; // kept for compat, not displayed in 360° mode
};

export function ProgressBar({ current, total }: ProgressBarProps) {
  const { t } = useI18n();
  const progress = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-30 bg-black/50 backdrop-blur-sm px-4 py-3 safe-area-bottom">
      <div className="flex items-center justify-between text-white text-sm mb-1.5">
        <span>360°</span>
        <span>{t("capture.progress_label", { current, total })}</span>
      </div>
      <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
