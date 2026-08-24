import type {
  CouncilBicanhEvidenceBundle,
} from "../../../bicanh/evidence/bundle/CouncilBicanhEvidenceBundleContract";

export type CouncilRealityAssessment =
  | "OBSERVED"
  | "PARTIAL"
  | "UNAVAILABLE";

export type CouncilRealityFindingSeverity =
  | "INFO"
  | "WARNING"
  | "CRITICAL";

export interface CouncilBicanhEvidenceFinding {
  readonly kind:
    "COUNCIL_BICANH_EVIDENCE_FINDING";

  readonly checkpoint: string;

  readonly assessment:
    CouncilRealityAssessment;

  readonly severity:
    CouncilRealityFindingSeverity;

  readonly evidenceAvailable: boolean;

  readonly contentAvailable: boolean;

  readonly runtimeAvailable: boolean;

  readonly manifestComplete: boolean;

  readonly runtimeSource: string;

  readonly runtimeRendering: boolean;

  readonly runtimeOnline: boolean;

  readonly runtimeHealthErrors: readonly string[];

  readonly runtimeHealthWarnings: readonly string[];

  readonly capturedAt: string;

  readonly finding: string;

  readonly recommendation: string;
}

export interface CouncilBicanhEvidenceFindingConsumer {
  assess(
    bundle: CouncilBicanhEvidenceBundle,
  ): CouncilBicanhEvidenceFinding;
}