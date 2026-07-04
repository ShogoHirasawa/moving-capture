"use client";

import { useState } from "react";
import { useI18n } from "@/hooks/useI18n";

type PermissionStepProps = {
  onGranted: () => void;
  onCameraReady: () => Promise<void>;
  onSensorReady: () => Promise<void>;
};

export function PermissionStep({
  onGranted,
  onCameraReady,
  onSensorReady,
}: PermissionStepProps) {
  const { t } = useI18n();
  const [status, setStatus] = useState<"idle" | "requesting" | "denied">(
    "idle"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGrant = async () => {
    setStatus("requesting");
    setErrorMessage(null);

    try {
      await onSensorReady();
      await onCameraReady();
      onGranted();
    } catch (err) {
      setStatus("denied");
      setErrorMessage(
        err instanceof Error ? err.message : t("permission.denied_description")
      );
    }
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center px-8">
      {status === "denied" ? (
        <div className="flex flex-col items-center max-w-[300px]">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mb-6">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white text-center mb-2">
            {t("permission.denied_title")}
          </h2>
          <p className="text-[13px] text-zinc-400 text-center mb-8 leading-relaxed">
            {errorMessage || t("permission.denied_description")}
          </p>
          <button
            onClick={handleGrant}
            className="w-full py-[14px] bg-[var(--accent)] text-white text-[17px] font-semibold rounded-2xl hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-all"
          >
            {t("common.retry")}
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center max-w-[300px]">
          <div className="w-16 h-16 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center mb-6">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white text-center mb-2">
            {t("permission.title")}
          </h2>
          <p className="text-[13px] text-zinc-400 text-center mb-8 leading-relaxed">
            {t("permission.description")}
          </p>
          <button
            onClick={handleGrant}
            disabled={status === "requesting"}
            className="w-full py-[14px] bg-[var(--accent)] text-white text-[17px] font-semibold rounded-2xl hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {status === "requesting" ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              </span>
            ) : (
              t("permission.grant_button")
            )}
          </button>
        </div>
      )}
    </div>
  );
}
