"use client";

/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";

type FlashEffectProps = {
  trigger: number;
};

export function FlashEffect({ trigger }: FlashEffectProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (trigger === 0) return;
    setVisible(true);
    const timeout = setTimeout(() => setVisible(false), 100);
    return () => clearTimeout(timeout);
  }, [trigger]);

  if (!visible) return null;

  return (
    <div className="absolute inset-0 z-40 bg-white pointer-events-none animate-[fadeOut_100ms_ease-out_forwards]" />
  );
}
