export type DotPosition = {
  cornerIndex: number; // Legacy field, always 0 in 360° mode
  dotIndex: number;    // 0-7 for 8 directions
  azimuth: number;
  pitch: number;
};

export type CapturedImage = {
  id: string;
  blob: Blob;
  dotPosition: DotPosition | null;
  capturedAt: number;
};

export type CaptureSessionState = {
  baselineAzimuth: number | null;
  capturedImages: CapturedImage[];
  remainingDots: DotPosition[];
  isAdditionalMode: boolean;
};

export type Orientation = {
  azimuth: number;
  pitch: number;
  isSupported: boolean;
  permission: "granted" | "denied" | "prompt";
};
