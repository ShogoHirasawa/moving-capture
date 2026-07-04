"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useCamera } from "@/hooks/useCamera";
import { useDeviceOrientation } from "@/hooks/useDeviceOrientation";
import { CaptureProvider, useCapture } from "@/contexts/CaptureContext";
import { PermissionStep } from "@/components/capture/PermissionStep";
import { CalibrationStep } from "@/components/capture/CalibrationStep";
import { ScanOnboarding } from "@/components/capture/ScanOnboarding";
import { CaptureStep } from "@/components/capture/CaptureStep";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import {
  clearRawImages,
  downloadCaptureZip,
} from "@/lib/capture/debugImageExport";

type Step = "permission" | "calibration" | "onboarding" | "capturing";

function CapturePageInner() {
  const camera = useCamera();
  const deviceOrientation = useDeviceOrientation();
  const { state: captureState, dispatch: captureDispatch } = useCapture();

  const [step, setStep] = useState<Step>("permission");

  const videoElRef = useRef<HTMLVideoElement>(null);

  // Drop originals stashed for the ZIP export when a new capture session
  // starts, so a previous session's photos never leak in.
  useEffect(() => {
    clearRawImages();
  }, []);

  useEffect(() => {
    const video = videoElRef.current;
    if (!video || !camera.stream) return;
    if (video.srcObject !== camera.stream) {
      video.srcObject = camera.stream;
      video.play().catch(() => {});
    }
  }, [camera.stream]);

  const handlePermissionGranted = useCallback(() => {
    setStep("calibration");
  }, []);

  const handleCameraReady = useCallback(async () => {
    await camera.start();
  }, [camera]);

  const handleSensorReady = useCallback(async () => {
    await deviceOrientation.requestPermission();
  }, [deviceOrientation]);

  const handleCalibrate = useCallback(() => {
    deviceOrientation.setBaseline();
    captureDispatch({ type: "SET_BASELINE", azimuth: 0 });
    setStep("onboarding");
  }, [deviceOrientation, captureDispatch]);

  const handleOnboardingStart = useCallback(() => {
    setStep("capturing");
  }, []);

  // Completion downloads the captured images as a ZIP (compressed + originals
  // + metadata.json) — the whole point of this app.
  const handleComplete = useCallback(async () => {
    await downloadCaptureZip(captureState.capturedImages);
  }, [captureState.capturedImages]);

  const captureFrame = useCallback(async (): Promise<Blob> => {
    const video = videoElRef.current;
    if (!video) throw new Error("Video element not available");

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context not available");

    ctx.drawImage(video, 0, 0);

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Failed to capture image"));
        },
        "image/jpeg",
        0.95
      );
    });
  }, []);

  const showCamera =
    step === "calibration" || step === "onboarding" || step === "capturing";

  return (
    <div className="relative flex flex-col flex-1 min-h-screen-safe">
      <video
        ref={videoElRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover ${
          showCamera ? "block" : "hidden"
        }`}
      />

      {step === "permission" && (
        <div className="relative z-10 flex flex-col flex-1 min-h-screen-safe bg-black">
          <header className="flex items-center justify-end p-4 safe-area-top">
            <LanguageSwitcher />
          </header>
          <PermissionStep
            onGranted={handlePermissionGranted}
            onCameraReady={handleCameraReady}
            onSensorReady={handleSensorReady}
          />
        </div>
      )}

      {step === "calibration" && (
        <CalibrationStep onCalibrate={handleCalibrate} />
      )}

      {step === "onboarding" && (
        <ScanOnboarding onStart={handleOnboardingStart} />
      )}

      {step === "capturing" && (
        <CaptureStep
          orientation={deviceOrientation.orientation}
          onCapture={captureFrame}
          onComplete={handleComplete}
        />
      )}
    </div>
  );
}

export default function CapturePage() {
  return (
    <CaptureProvider>
      <CapturePageInner />
    </CaptureProvider>
  );
}
