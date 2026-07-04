"use client";

import { DotPosition } from "@/types/capture";
import { projectToScreen } from "@/lib/capture/screenProjection";

type DotOverlayProps = {
  dots: DotPosition[];
  deviceAzimuth: number;
  devicePitch: number;
  screenWidth: number;
  screenHeight: number;
  alignedDotId: string | null;
  alignmentProgress: number; // 0 to 1
};

function dotId(dot: DotPosition): string {
  return `${dot.cornerIndex}-${dot.dotIndex}`;
}

export function DotOverlay({
  dots,
  deviceAzimuth,
  devicePitch,
  screenWidth,
  screenHeight,
  alignedDotId,
  alignmentProgress,
}: DotOverlayProps) {
  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {dots.map((dot) => {
        const pos = projectToScreen(
          dot.azimuth,
          dot.pitch,
          deviceAzimuth,
          devicePitch,
          screenWidth,
          screenHeight
        );

        if (!pos.isOnScreen) return null;

        const id = dotId(dot);
        const isThisAligned = alignedDotId === id;

        return (
          <div
            key={id}
            className="absolute"
            style={{
              left: pos.x - 60,
              top: pos.y - 60,
              width: 120,
              height: 120,
            }}
          >
            {/* Dot circle */}
            <div className="w-full h-full rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center">
              <div className="text-white/70 text-lg">&#x2715;</div>
            </div>

            {/* Progress circle (SVG) when aligned */}
            {isThisAligned && alignmentProgress > 0 && (
              <svg
                className="absolute inset-0 w-full h-full -rotate-90"
                viewBox="0 0 100 100"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="4"
                  strokeDasharray={`${alignmentProgress * 289} 289`}
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}

export { dotId };
