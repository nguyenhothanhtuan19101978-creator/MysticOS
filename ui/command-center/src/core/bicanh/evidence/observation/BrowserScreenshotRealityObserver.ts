import type {
  MysticEyesRealityObservation,
  MysticEyesRealityObservationInput,
  MysticEyesRealityObserver,
} from "./MysticEyesRealityObservationContract.js";
export class BrowserScreenshotRealityObserver
  implements MysticEyesRealityObserver
{
  observe(
    input: MysticEyesRealityObservationInput,
  ): MysticEyesRealityObservation {
    const interpretation = input.interpretation;

    const allSignalsValid =
      interpretation.imagePresent &&
      interpretation.pngSignatureValid &&
      interpretation.viewportValid &&
      interpretation.browserRealityReachable;

    const partialSignals =
      interpretation.imagePresent ||
      interpretation.pngSignatureValid ||
      interpretation.viewportValid ||
      interpretation.browserRealityReachable;

    const realityState = allSignalsValid
      ? "OBSERVED"
      : partialSignals
        ? "PARTIAL"
        : "UNAVAILABLE";

    const confidence = allSignalsValid
      ? "HIGH"
      : partialSignals
        ? "MEDIUM"
        : "LOW";

    return {
      kind: "MYSTIC_EYES_REALITY_OBSERVATION",
      realityState,
      confidence,
      source: "REAL_BROWSER_SCREENSHOT",
      url: interpretation.url,
      title: interpretation.title,
      capturedAt: interpretation.capturedAt,
      viewport: interpretation.viewport,
      signals: interpretation.observations,
    };
  }
}