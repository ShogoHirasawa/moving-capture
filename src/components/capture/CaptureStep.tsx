"use client";

/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import { useCapture } from "@/contexts/CaptureContext";
import { useWakeLock } from "@/hooks/useWakeLock";
import { DotOverlay } from "./DotOverlay";
import { Reticle } from "./Reticle";
import { MiniMap } from "./MiniMap";
import { EdgeArrow } from "./EdgeArrow";
import { ProgressBar } from "./ProgressBar";
import { FlashEffect } from "./FlashEffect";
import { Orientation, DotPosition, CapturedImage } from "@/types/capture";
import {
  projectToScreen,
  isAligned,
  ALIGNMENT_DURATION_MS,
} from "@/lib/capture/screenProjection";
import { compressImage } from "@/lib/capture/imageCompress";
import { storeRawImage, downloadCaptureZip } from "@/lib/capture/debugImageExport";
import { TOTAL_GUIDED_PHOTOS, MAX_ADDITIONAL_PHOTOS } from "@/lib/capture/dotPositions";

type CaptureStepProps = {
  orientation: Orientation;
  onCapture: () => Promise<Blob>;
  onComplete: () => void;
};

export function CaptureStep({
  orientation,
  onCapture,
  onComplete,
}: CaptureStepProps) {
  const { t } = useI18n();
  const { state, dispatch } = useCapture();
  useWakeLock();

  const [flashTrigger, setFlashTrigger] = useState(0);
  const [alignedDotId, setAlignedDotId] = useState<string | null>(null);
  const [alignmentProgress, setAlignmentProgress] = useState(0);
  const [screenSize, setScreenSize] = useState({ w: 0, h: 0 });

  const alignmentStartRef = useRef<number | null>(null);
  const isCapturingRef = useRef(false);
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    const update = () =>
      setScreenSize({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const remainingDots = state.remainingDots;

  // Show only the next dot to capture (sequential, one at a time)
  const currentDot = useMemo(
    () => (remainingDots.length > 0 ? [remainingDots[0]] : []),
    [remainingDots]
  );

  const guidedCaptured = state.capturedImages.filter(
    (img) => img.dotPosition !== null
  ).length;

  const allGuidedDone = remainingDots.length === 0 && guidedCaptured > 0;

  // Auto-capture handler
  const handleAutoCapture = useCallback(
    async (dot: DotPosition) => {
      try {
        const rawBlob = await onCapture();
        const compressed = await compressImage(rawBlob);

        const image = {
          id: `guided-${Date.now()}`,
          blob: compressed,
          dotPosition: dot,
          capturedAt: Date.now(),
        };
        storeRawImage(image.id, rawBlob);

        dispatch({ type: "CAPTURE_DOT", image, dot });
        setFlashTrigger((prev) => prev + 1);

        if (navigator.vibrate) {
          navigator.vibrate(50);
        }
      } catch (err) {
        console.error("Capture failed:", err);
      } finally {
        isCapturingRef.current = false;
        alignmentStartRef.current = null;
        setAlignedDotId(null);
        setAlignmentProgress(0);
      }
    },
    [onCapture, dispatch]
  );

  // Alignment detection loop
  useEffect(() => {
    if (allGuidedDone || state.isAdditionalMode) {
      setAlignedDotId(null);
      setAlignmentProgress(0);
      return;
    }

    const loop = () => {
      if (screenSize.w === 0) {
        animFrameRef.current = requestAnimationFrame(loop);
        return;
      }

      let foundAligned: DotPosition | null = null;

      for (const dot of currentDot) {
        const pos = projectToScreen(
          dot.azimuth,
          dot.pitch,
          orientation.azimuth,
          orientation.pitch,
          screenSize.w,
          screenSize.h
        );
        if (pos.isOnScreen && isAligned(pos.x, pos.y, screenSize.w, screenSize.h)) {
          foundAligned = dot;
          break;
        }
      }

      if (foundAligned && !isCapturingRef.current) {
        const id = `${foundAligned.cornerIndex}-${foundAligned.dotIndex}`;
        setAlignedDotId(id);

        if (alignmentStartRef.current === null) {
          alignmentStartRef.current = Date.now();
        }

        const elapsed = Date.now() - alignmentStartRef.current;
        const progress = Math.min(elapsed / ALIGNMENT_DURATION_MS, 1);
        setAlignmentProgress(progress);

        if (elapsed >= ALIGNMENT_DURATION_MS) {
          isCapturingRef.current = true;
          handleAutoCapture(foundAligned);
        }
      } else {
        setAlignedDotId(null);
        setAlignmentProgress(0);
        alignmentStartRef.current = null;
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [currentDot, orientation, screenSize, allGuidedDone, state.isAdditionalMode, handleAutoCapture]);

  // Edge arrow: point toward the current target dot
  const edgeArrowDirection = useMemo(() => {
    if (currentDot.length === 0 || screenSize.w === 0) return null;

    const dot = currentDot[0];
    const pos = projectToScreen(
      dot.azimuth,
      dot.pitch,
      orientation.azimuth,
      orientation.pitch,
      screenSize.w,
      screenSize.h
    );

    if (pos.isOnScreen) return null;

    const dx = pos.x - screenSize.w / 2;
    const dy = pos.y - screenSize.h / 2;

    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? "right" as const : "left" as const;
    } else {
      return dy > 0 ? "down" as const : "up" as const;
    }
  }, [currentDot, orientation, screenSize]);

  // Completed: download ZIP / optionally take additional photos
  if (allGuidedDone && !state.isAdditionalMode) {
    return (
      <div className="relative z-10 flex flex-col flex-1 min-h-screen-safe items-center justify-center px-6 gap-4">
        <div className="bg-black/60 backdrop-blur-sm rounded-2xl p-6 text-center">
          <div className="text-4xl mb-3">&#x2705;</div>
          <p className="text-white text-lg font-bold mb-1">
            {t("capture.progress_label", { current: TOTAL_GUIDED_PHOTOS, total: TOTAL_GUIDED_PHOTOS })}
          </p>
        </div>
        <ZipDownloadButton images={state.capturedImages} />
        <button
          onClick={() => dispatch({ type: "ENTER_ADDITIONAL_MODE" })}
          className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-full font-medium hover:bg-white/30 transition-colors"
        >
          {t("capture.additional_button")}
        </button>
      </div>
    );
  }

  return (
    <div className="relative z-10 flex flex-col flex-1 min-h-screen-safe">
      <FlashEffect trigger={flashTrigger} />
      <Reticle />

      {!state.isAdditionalMode && (
        <>
          <DotOverlay
            dots={currentDot}
            deviceAzimuth={orientation.azimuth}
            devicePitch={orientation.pitch}
            screenWidth={screenSize.w}
            screenHeight={screenSize.h}
            alignedDotId={alignedDotId}
            alignmentProgress={alignmentProgress}
          />
          <MiniMap
            capturedCount={guidedCaptured}
            remainingDots={remainingDots}
            deviceAzimuth={orientation.azimuth}
          />
          {edgeArrowDirection && <EdgeArrow direction={edgeArrowDirection} />}
          <ProgressBar
            current={guidedCaptured}
            total={TOTAL_GUIDED_PHOTOS}
            currentCorner={0}
          />
        </>
      )}

      {state.isAdditionalMode && (
        <AdditionalModeUI
          onCapture={onCapture}
          onComplete={onComplete}
          capturedCount={
            state.capturedImages.filter((img) => img.dotPosition === null).length
          }
        />
      )}
    </div>
  );
}

// Exports captured images as a ZIP (compressed + pre-compression originals +
// metadata.json) and triggers a browser download — the app's primary output.
function ZipDownloadButton({ images }: { images: CapturedImage[] }) {
  const [status, setStatus] = useState<"idle" | "zipping" | "error">("idle");

  const handleDownload = async () => {
    if (status === "zipping") return;
    setStatus("zipping");
    try {
      await downloadCaptureZip(images);
      setStatus("idle");
    } catch (err) {
      console.error("Capture ZIP export failed:", err);
      setStatus("error");
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={status === "zipping"}
      className="px-8 py-4 bg-green-600 text-white text-lg font-semibold rounded-full shadow-lg hover:bg-green-700 active:bg-green-800 disabled:opacity-50 transition-colors"
    >
      {status === "zipping"
        ? "ZIP作成中..."
        : status === "error"
          ? "失敗しました（再試行）"
          : "\u{1F4E6} 画像をZIPでダウンロード"}
    </button>
  );
}

function AdditionalModeUI({
  onCapture,
  onComplete,
  capturedCount,
}: {
  onCapture: () => Promise<Blob>;
  onComplete: () => void;
  capturedCount: number;
}) {
  const { t } = useI18n();
  const { dispatch } = useCapture();
  const [flashTrigger, setFlashTrigger] = useState(0);

  const handleManualCapture = async () => {
    if (capturedCount >= MAX_ADDITIONAL_PHOTOS) return;
    try {
      const rawBlob = await onCapture();
      const compressed = await compressImage(rawBlob);
      const image = {
        id: `additional-${Date.now()}`,
        blob: compressed,
        dotPosition: null,
        capturedAt: Date.now(),
      };
      storeRawImage(image.id, rawBlob);
      dispatch({ type: "ADD_ADDITIONAL_PHOTO", image });
      setFlashTrigger((prev) => prev + 1);
      if (navigator.vibrate) navigator.vibrate(50);
    } catch (err) {
      console.error("Additional capture failed:", err);
    }
  };

  return (
    <div className="relative z-10 flex flex-col flex-1 items-center justify-end pb-8 px-6">
      <FlashEffect trigger={flashTrigger} />

      <div className="bg-black/60 backdrop-blur-sm rounded-xl px-4 py-2 mb-4">
        <p className="text-white text-sm font-medium">
          {t("capture.additional_count", { count: capturedCount })}
        </p>
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleManualCapture}
          disabled={capturedCount >= MAX_ADDITIONAL_PHOTOS}
          className="w-16 h-16 rounded-full bg-white border-4 border-zinc-300 hover:bg-zinc-100 active:bg-zinc-200 disabled:opacity-50 transition-colors"
          aria-label={t("capture.shutter_button")}
        />
        <button
          onClick={onComplete}
          className="px-6 py-3 bg-green-600 text-white rounded-full font-medium hover:bg-green-700 transition-colors self-center"
        >
          {t("capture.done_button")}
        </button>
      </div>
    </div>
  );
}
