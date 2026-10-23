import type {
  RealityEvidenceAssembly,
} from "../assembly/RealityEvidenceAssemblyContract.js";
export interface RealityEvidenceRecord {
  readonly kind: "REALITY_EVIDENCE_RECORD";
  readonly accepted: boolean;
  readonly source: "REAL_BROWSER_SCREENSHOT";
  readonly realityState:
    | "OBSERVED"
    | "PARTIAL"
    | "UNAVAILABLE";
  readonly confidence: "HIGH" | "MEDIUM" | "LOW";
  readonly url: string;
  readonly title: string;
  readonly capturedAt: string;
  readonly viewport: {
    readonly width: number;
    readonly height: number;
  };
}

export interface RealityEvidenceConsumer {
  consume(
    assembly: RealityEvidenceAssembly,
  ): RealityEvidenceRecord;
}