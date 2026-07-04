"use client";

import { createContext, useContext, useReducer, ReactNode } from "react";
import { CapturedImage, CaptureSessionState, DotPosition } from "@/types/capture";
import { generateDotPositions, MAX_ADDITIONAL_PHOTOS } from "@/lib/capture/dotPositions";

type CaptureAction =
  | { type: "SET_BASELINE"; azimuth: number }
  | { type: "CAPTURE_DOT"; image: CapturedImage; dot: DotPosition }
  | { type: "ENTER_ADDITIONAL_MODE" }
  | { type: "ADD_ADDITIONAL_PHOTO"; image: CapturedImage }
  | { type: "RESET" };

const initialState: CaptureSessionState = {
  baselineAzimuth: null,
  capturedImages: [],
  remainingDots: [],
  isAdditionalMode: false,
};

function captureReducer(
  state: CaptureSessionState,
  action: CaptureAction
): CaptureSessionState {
  switch (action.type) {
    case "SET_BASELINE": {
      const allDots = generateDotPositions(0);
      return {
        ...state,
        baselineAzimuth: action.azimuth,
        remainingDots: allDots,
      };
    }

    case "CAPTURE_DOT": {
      const newCaptured = [...state.capturedImages, action.image];
      const newRemaining = state.remainingDots.filter(
        (d) => d.dotIndex !== action.dot.dotIndex
      );

      return {
        ...state,
        capturedImages: newCaptured,
        remainingDots: newRemaining,
      };
    }

    case "ENTER_ADDITIONAL_MODE":
      return { ...state, isAdditionalMode: true };

    case "ADD_ADDITIONAL_PHOTO": {
      const additionalCount = state.capturedImages.filter(
        (img) => img.dotPosition === null
      ).length;
      if (additionalCount >= MAX_ADDITIONAL_PHOTOS) return state;
      return {
        ...state,
        capturedImages: [...state.capturedImages, action.image],
      };
    }

    case "RESET":
      return initialState;

    default:
      return state;
  }
}

type CaptureContextType = {
  state: CaptureSessionState;
  dispatch: React.Dispatch<CaptureAction>;
};

const CaptureContext = createContext<CaptureContextType | null>(null);

export function CaptureProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(captureReducer, initialState);

  return (
    <CaptureContext.Provider value={{ state, dispatch }}>
      {children}
    </CaptureContext.Provider>
  );
}

export function useCapture(): CaptureContextType {
  const context = useContext(CaptureContext);
  if (!context) {
    throw new Error("useCapture must be used within a CaptureProvider");
  }
  return context;
}
