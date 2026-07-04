"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Orientation } from "@/types/capture";

type DeviceOrientationEventWithWebkit = DeviceOrientationEvent & {
  webkitCompassHeading?: number | null;
};

function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function normalizeAngle(angle: number): number {
  return ((angle % 360) + 360) % 360;
}

export function useDeviceOrientation() {
  const [orientation, setOrientation] = useState<Orientation>({
    azimuth: 0,
    pitch: 0,
    isSupported: false,
    permission: "prompt",
  });
  const baselineAzimuthRef = useRef<number | null>(null);
  const baselinePitchRef = useRef<number | null>(null);

  const handleOrientation = useCallback(
    (event: DeviceOrientationEvent) => {
      const e = event as DeviceOrientationEventWithWebkit;

      let azimuth: number;
      // iOS: prefer webkitCompassHeading (more reliable than alpha)
      if (
        isIOS() &&
        e.webkitCompassHeading != null &&
        !isNaN(e.webkitCompassHeading)
      ) {
        azimuth = e.webkitCompassHeading;
      } else if (e.alpha != null) {
        // Android / fallback: alpha is 0-360 counterclockwise
        azimuth = normalizeAngle(360 - e.alpha);
      } else {
        // No orientation data available yet — skip this event
        return;
      }

      // Pitch: when phone is held vertically, beta ≈ 90
      const beta = e.beta ?? 90;
      const pitch = beta - 90;

      const baseline = baselineAzimuthRef.current;
      const baselinePitch = baselinePitchRef.current;

      const relativeAzimuth =
        baseline !== null ? normalizeAngle(azimuth - baseline) : azimuth;
      const relativePitch =
        baselinePitch !== null ? pitch - baselinePitch : pitch;

      setOrientation((prev) => ({
        ...prev,
        azimuth: relativeAzimuth,
        pitch: relativePitch,
      }));
    },
    []
  );

  const requestPermission = useCallback(async () => {
    if (typeof DeviceOrientationEvent === "undefined") {
      throw new Error("DeviceOrientationEvent is not supported");
    }

    const DOE = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };

    if (typeof DOE.requestPermission === "function") {
      // iOS: explicit permission required, must be called from user gesture
      const result = await DOE.requestPermission();
      if (result !== "granted") {
        throw new Error("Sensor permission denied");
      }
      setOrientation((prev) => ({
        ...prev,
        isSupported: true,
        permission: "granted",
      }));
      window.addEventListener("deviceorientation", handleOrientation, true);
    } else {
      // Non-iOS: permission is implicit, just register listener
      setOrientation((prev) => ({
        ...prev,
        isSupported: true,
        permission: "granted",
      }));
      window.addEventListener("deviceorientation", handleOrientation, true);
    }
  }, [handleOrientation]);

  const setBaseline = useCallback(() => {
    setOrientation((prev) => {
      baselineAzimuthRef.current = prev.azimuth;
      baselinePitchRef.current = prev.pitch;
      return {
        ...prev,
        azimuth: 0,
        pitch: 0,
      };
    });
  }, []);

  useEffect(() => {
    return () => {
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, [handleOrientation]);

  return {
    orientation,
    requestPermission,
    setBaseline,
  };
}
