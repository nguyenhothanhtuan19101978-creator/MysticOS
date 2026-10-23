export interface MysticEyesRealityObservationInput {
  readonly interpretation: {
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
  };
}

export interface MysticEyesRealityObservation {
  readonly kind: "MYSTIC_EYES_REALITY_OBSERVATION";
  readonly realityState:
    | "OBSERVED"
    | "PARTIAL"
    | "UNAVAILABLE";
  readonly confidence: "HIGH" | "MEDIUM" | "LOW";
  readonly source: "REAL_BROWSER_SCREENSHOT";
  readonly url: string;
  readonly title: string;
  readonly capturedAt: string;
  readonly viewport: {
    readonly width: number;
    readonly height: number;
  };
  readonly signals: readonly string[];
}

export interface MysticEyesRealityObserver {
  observe(
    input: MysticEyesRealityObservationInput,
  ): MysticEyesRealityObservation;
}