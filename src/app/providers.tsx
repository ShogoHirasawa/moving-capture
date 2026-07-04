"use client";

import { ReactNode } from "react";
import { I18nProvider } from "@/hooks/useI18n";
import { OrientationWarning } from "@/components/common/OrientationWarning";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <OrientationWarning />
      {children}
    </I18nProvider>
  );
}
