"use client";

import { useI18n } from "@/hooks/useI18n";

export function OrientationWarning() {
  const { t } = useI18n();

  return (
    <div className="orientation-warning">
      <div className="text-5xl mb-4">📱</div>
      <h2 className="text-xl font-bold">
        {t("orientation_warning.title")}
      </h2>
      <p className="text-zinc-300">
        {t("orientation_warning.description")}
      </p>
    </div>
  );
}
