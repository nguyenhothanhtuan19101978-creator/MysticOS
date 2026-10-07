import type { EvidenceContentSnapshot } from "./content/EvidenceContentContract";
import type { EvidenceRuntimeSnapshot } from "./runtime/EvidenceRuntimeContract";
import type { ScreenshotEvidence } from "./screenshot/ScreenshotEvidenceContract";

export interface RealityEvidence {
  readonly kind: "REALITY_EVIDENCE";
  readonly capturedAt: string;

  readonly screenshot: ScreenshotEvidence;
  readonly content: EvidenceContentSnapshot;
  readonly runtime: EvidenceRuntimeSnapshot;
}