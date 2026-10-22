export interface ScreenshotRealityInterpretationInput {
  readonly imageData: string;
  readonly mimeType: "image/png";
  readonly url: string;
  readonly title: string;
  readonly capturedAt: string;
  readonly viewport: {
    readonly width: number;
    readonly height: number;
  };
}

export interface ScreenshotRealityInterpretation {
  readonly kind: "SCREENSHOT_REALITY_INTERPRETATION";
  readonly valid: boolean;
  readonly imagePresent: boolean;
  readonly pngSignatureValid: boolean;
  readonly viewportValid: boolean;
  readonly browserRealityReachable: boolean;
  readonly url: string;
  readonly title: string;
  readonly capturedAt: string;
  readonly viewport: {
    readonly width: number;
    readonly height: number;
  };
  readonly observations: readonly string[];
}

export interface ScreenshotRealityInterpreter {
  interpret(
    input: ScreenshotRealityInterpretationInput,
  ): ScreenshotRealityInterpretation;
}
