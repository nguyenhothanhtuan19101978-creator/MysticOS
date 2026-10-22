import type { EvidenceContentSnapshot } from "./content/EvidenceContentContract.js";
import type { EvidenceRuntimeSnapshot } from "./runtime/EvidenceRuntimeContract.js";
import type { ScreenshotEvidence } from "./screenshot/ScreenshotEvidenceContract.js";
export interface RealityEvidence {
  readonly kind: "REALITY_EVIDENCE";
  readonly capturedAt: string;

  readonly screenshot: ScreenshotEvidence;
  readonly content: EvidenceContentSnapshot;
  readonly runtime: EvidenceRuntimeSnapshot;
}
