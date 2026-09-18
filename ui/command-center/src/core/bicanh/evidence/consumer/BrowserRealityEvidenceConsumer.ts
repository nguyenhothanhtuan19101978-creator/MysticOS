import type {
  RealityEvidenceConsumer,
  RealityEvidenceRecord,
} from "./RealityEvidenceConsumerContract.js";

export class BrowserRealityEvidenceConsumer
  implements RealityEvidenceConsumer
{
  consume(
    assembly: Parameters<RealityEvidenceConsumer["consume"]>[0],
  ): RealityEvidenceRecord {
    return {
      kind: "REALITY_EVIDENCE_RECORD",
      accepted: assembly.valid,
      source: "REAL_BROWSER_SCREENSHOT",
      realityState: assembly.observation.realityState,
      confidence: assembly.observation.confidence,
      url: assembly.observation.url,
      title: assembly.observation.title,
      capturedAt: assembly.observation.capturedAt,
      viewport: assembly.observation.viewport,
    };
  }
}