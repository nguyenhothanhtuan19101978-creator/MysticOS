import type {
  RealityEvidenceConsumer,
  RealityEvidenceRecord,
} from "./RealityEvidenceConsumerContract.js";

export class BrowserRealityEvidenceConsumer implements RealityEvidenceConsumer {
  consume(
    assembly: Parameters<RealityEvidenceConsumer["consume"]>[0],
  ): RealityEvidenceRecord {
    const interpretation = assembly.interpretation;
    const observation = assembly.observation;

    const viewportMatches =
      interpretation.viewport.width === observation.viewport.width &&
      interpretation.viewport.height === observation.viewport.height;

    const metadataMatches =
      interpretation.url === observation.url &&
      interpretation.title === observation.title &&
      interpretation.capturedAt === observation.capturedAt;

    const viewportValid =
      Number.isFinite(observation.viewport.width) &&
      Number.isFinite(observation.viewport.height) &&
      observation.viewport.width > 0 &&
      observation.viewport.height > 0;

    const accepted =
      assembly.valid &&
      interpretation.valid &&
      interpretation.imagePresent &&
      interpretation.pngSignatureValid &&
      interpretation.viewportValid &&
      interpretation.browserRealityReachable &&
      observation.kind === "MYSTIC_EYES_REALITY_OBSERVATION" &&
      observation.source === "REAL_BROWSER_SCREENSHOT" &&
      observation.realityState === "OBSERVED" &&
      observation.confidence === "HIGH" &&
      viewportValid &&
      viewportMatches &&
      metadataMatches &&
      observation.url.length > 0 &&
      observation.title.length > 0 &&
      Number.isFinite(Date.parse(observation.capturedAt));

    return {
      kind: "REALITY_EVIDENCE_RECORD",
      accepted,
      source: "REAL_BROWSER_SCREENSHOT",
      realityState: observation.realityState,
      confidence: observation.confidence,
      url: observation.url,
      title: observation.title,
      capturedAt: observation.capturedAt,
      viewport: observation.viewport,
    };
  }
}
