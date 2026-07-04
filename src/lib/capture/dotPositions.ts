import { DotPosition } from "@/types/capture";

// Horizontal: 16 directions at 22.5° intervals
const HORIZONTAL_AZIMUTHS = [
  0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5,
  180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5,
];

// Vertical (up/down): 8 directions at 45° intervals
const VERTICAL_AZIMUTHS = [0, 45, 90, 135, 180, 225, 270, 315];
const PITCH_UP = 30;
const PITCH_DOWN = -30;

function normalizeAngle(angle: number): number {
  return ((angle % 360) + 360) % 360;
}

export function generateDotPositions(baselineAzimuth: number): DotPosition[] {
  const dots: DotPosition[] = [];
  let index = 0;

  // Horizontal ring (16 dots, pitch 0)
  for (const az of HORIZONTAL_AZIMUTHS) {
    dots.push({
      cornerIndex: 0,
      dotIndex: index++,
      azimuth: normalizeAngle(baselineAzimuth + az),
      pitch: 0,
    });
  }

  // Upper ring (8 dots, pitch +30°)
  for (const az of VERTICAL_AZIMUTHS) {
    dots.push({
      cornerIndex: 1, // 1 = upper ring
      dotIndex: index++,
      azimuth: normalizeAngle(baselineAzimuth + az),
      pitch: PITCH_UP,
    });
  }

  // Lower ring (8 dots, pitch -30°)
  for (const az of VERTICAL_AZIMUTHS) {
    dots.push({
      cornerIndex: 2, // 2 = lower ring
      dotIndex: index++,
      azimuth: normalizeAngle(baselineAzimuth + az),
      pitch: PITCH_DOWN,
    });
  }

  return dots;
}

export const TOTAL_GUIDED_PHOTOS =
  HORIZONTAL_AZIMUTHS.length + VERTICAL_AZIMUTHS.length * 2; // 32

export const MAX_ADDITIONAL_PHOTOS = 16;

/**
 * Get a human-readable direction label key for the given azimuth offset.
 */
export function getDirectionLabel(azimuthOffset: number): string {
  const normalized = normalizeAngle(azimuthOffset);
  if (normalized < 22.5 || normalized >= 337.5) return "direction_front";
  if (normalized < 67.5) return "direction_front_right";
  if (normalized < 112.5) return "direction_right";
  if (normalized < 157.5) return "direction_back_right";
  if (normalized < 202.5) return "direction_back";
  if (normalized < 247.5) return "direction_back_left";
  if (normalized < 292.5) return "direction_left";
  return "direction_front_left";
}
