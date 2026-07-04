// Camera field of view (approximate, fixed for MVP)
const HORIZONTAL_FOV = 60; // degrees
const VERTICAL_FOV = 80;   // degrees

// Alignment threshold: reticle must be within this radius (px) of dot center
// Spec says 50px, but increased for usability on mobile (sensor jitter)
export const ALIGNMENT_RADIUS = 100;

// Auto-shutter: alignment must hold for this duration (ms)
// Spec says 1000ms, but reduced for usability (sensor jitter makes it hard to hold steady)
export const ALIGNMENT_DURATION_MS = 600;

export type ScreenPosition = {
  x: number;
  y: number;
  isOnScreen: boolean;
};

/**
 * Project a dot's world position to screen coordinates based on current device orientation.
 *
 * @param dotAz - Dot's absolute azimuth (degrees, 0-360)
 * @param dotPitch - Dot's pitch (degrees, positive = up)
 * @param deviceAz - Device's current azimuth (degrees, 0-360)
 * @param devicePitch - Device's current pitch (degrees)
 * @param screenW - Screen width in pixels
 * @param screenH - Screen height in pixels
 */
export function projectToScreen(
  dotAz: number,
  dotPitch: number,
  deviceAz: number,
  devicePitch: number,
  screenW: number,
  screenH: number
): ScreenPosition {
  // Normalize relative azimuth to -180..+180
  const relativeAz = ((dotAz - deviceAz + 540) % 360) - 180;
  const relativePitch = dotPitch - devicePitch;

  const x = screenW / 2 + (relativeAz / HORIZONTAL_FOV) * screenW;
  const y = screenH / 2 - (relativePitch / VERTICAL_FOV) * screenH;

  const isOnScreen = x >= 0 && x <= screenW && y >= 0 && y <= screenH;

  return { x, y, isOnScreen };
}

/**
 * Check if a dot is aligned with the screen center (reticle position).
 */
export function isAligned(
  screenX: number,
  screenY: number,
  screenW: number,
  screenH: number
): boolean {
  const centerX = screenW / 2;
  const centerY = screenH / 2;
  const distance = Math.sqrt(
    (screenX - centerX) ** 2 + (screenY - centerY) ** 2
  );
  return distance < ALIGNMENT_RADIUS;
}

/**
 * Get the direction to the nearest off-screen dot.
 * Returns an angle in degrees (0 = right, 90 = down, 180 = left, 270 = up).
 */
export function getOffScreenDirection(
  dotScreenX: number,
  dotScreenY: number,
  screenW: number,
  screenH: number
): { angle: number; edgeX: number; edgeY: number } {
  const centerX = screenW / 2;
  const centerY = screenH / 2;
  const dx = dotScreenX - centerX;
  const dy = dotScreenY - centerY;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  // Clamp to screen edge with 20px padding
  const padding = 20;
  const clampedX = Math.max(padding, Math.min(screenW - padding, dotScreenX));
  const clampedY = Math.max(padding, Math.min(screenH - padding, dotScreenY));

  return { angle, edgeX: clampedX, edgeY: clampedY };
}
