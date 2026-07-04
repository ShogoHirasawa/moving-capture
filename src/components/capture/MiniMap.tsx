"use client";

import { TOTAL_GUIDED_PHOTOS } from "@/lib/capture/dotPositions";
import { DotPosition } from "@/types/capture";

type MiniMapProps = {
  capturedCount: number;
  remainingDots: DotPosition[];
  deviceAzimuth: number;
};

export function MiniMap({
  capturedCount,
  remainingDots,
  deviceAzimuth,
}: MiniMapProps) {
  const remainingSet = new Set(remainingDots.map((d) => d.dotIndex));

  const cx = 40;
  const cy = 40;

  return (
    <div className="absolute top-4 right-4 z-30">
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle cx={cx} cy={cy} r="38" fill="black" fillOpacity="0.5" stroke="white" strokeOpacity="0.3" strokeWidth="1" />

        {/* Horizontal ring (outer) */}
        {Array.from({ length: 16 }).map((_, i) => {
          const angle = (i * 360) / 16 - 90;
          const rad = (angle * Math.PI) / 180;
          const x = cx + 30 * Math.cos(rad);
          const y = cy + 30 * Math.sin(rad);
          const captured = !remainingSet.has(i);

          return (
            <circle
              key={`h-${i}`}
              cx={x}
              cy={y}
              r="3.5"
              fill={captured ? "#3b82f6" : "white"}
              fillOpacity={captured ? 0.9 : 0.2}
            />
          );
        })}

        {/* Upper ring (inner-top) */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * 360) / 8 - 90;
          const rad = (angle * Math.PI) / 180;
          const x = cx + 18 * Math.cos(rad);
          const y = cy - 4 + 18 * Math.sin(rad);
          const captured = !remainingSet.has(16 + i);

          return (
            <circle
              key={`u-${i}`}
              cx={x}
              cy={y}
              r="2.5"
              fill={captured ? "#22c55e" : "white"}
              fillOpacity={captured ? 0.9 : 0.15}
            />
          );
        })}

        {/* Lower ring (inner-bottom) */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * 360) / 8 - 90;
          const rad = (angle * Math.PI) / 180;
          const x = cx + 18 * Math.cos(rad);
          const y = cy + 4 + 18 * Math.sin(rad);
          const captured = !remainingSet.has(24 + i);

          return (
            <circle
              key={`l-${i}`}
              cx={x}
              cy={y}
              r="2.5"
              fill={captured ? "#f59e0b" : "white"}
              fillOpacity={captured ? 0.9 : 0.15}
            />
          );
        })}

        {/* Device heading indicator */}
        {(() => {
          const pointerAngle = deviceAzimuth - 90;
          const rad = (pointerAngle * Math.PI) / 180;
          const px = cx + 35 * Math.cos(rad);
          const py = cy + 35 * Math.sin(rad);
          return <circle cx={px} cy={py} r="2.5" fill="#eab308" fillOpacity="0.9" />;
        })()}

        {/* Center count */}
        <text x={cx} y={cy + 3} textAnchor="middle" fill="white" fillOpacity="0.6" fontSize="8" fontWeight="bold">
          {capturedCount}/{TOTAL_GUIDED_PHOTOS}
        </text>
      </svg>
    </div>
  );
}
