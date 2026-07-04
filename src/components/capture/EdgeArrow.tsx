"use client";

import { useI18n } from "@/hooks/useI18n";

type EdgeArrowProps = {
  direction: "left" | "right" | "up" | "down";
};

export function EdgeArrow({ direction }: EdgeArrowProps) {
  const { t } = useI18n();

  const positionClasses: Record<string, string> = {
    left: "left-5 top-1/2 -translate-y-1/2",
    right: "right-5 top-1/2 -translate-y-1/2",
    up: "top-24 left-1/2 -translate-x-1/2",
    down: "bottom-24 left-1/2 -translate-x-1/2",
  };

  const arrows: Record<string, string> = {
    left: "←",
    right: "→",
    up: "↑",
    down: "↓",
  };

  const labelKeys: Record<string, string> = {
    left: "capture.arrow_turn_left",
    right: "capture.arrow_turn_right",
    up: "capture.arrow_look_up",
    down: "capture.arrow_look_down",
  };

  return (
    <div
      className={`absolute z-20 flex items-center gap-2 ${positionClasses[direction]}`}
    >
      <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center gap-2">
        <span className="text-white text-2xl">{arrows[direction]}</span>
        <span className="text-white text-sm font-medium">
          {t(labelKeys[direction])}
        </span>
      </div>
    </div>
  );
}
