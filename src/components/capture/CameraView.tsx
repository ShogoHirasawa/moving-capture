"use client";

import { RefObject, useEffect, useRef } from "react";

type CameraViewProps = {
  stream: MediaStream | null;
  videoRef: RefObject<HTMLVideoElement | null>;
};

export function CameraView({ stream, videoRef }: CameraViewProps) {
  // Track if we've connected the stream to this video element.
  // Re-run on every render to catch when the DOM element changes
  // (e.g., CalibrationStep → CaptureStep transition).
  const connectedStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return;
    // Only reconnect if stream or video element changed
    if (video.srcObject !== stream) {
      video.srcObject = stream;
      connectedStreamRef.current = stream;
      video.play().catch(() => {});
    }
  });

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className="absolute inset-0 w-full h-full object-cover"
    />
  );
}
