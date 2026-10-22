import type {
  CouncilDailyWorkNextItem,
  CouncilDailyWorkRequest,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract";

/**
 * Durable work metadata deliberately excludes request-scoped security state.
 * A checkpoint is evidence of prior progress, never a persisted credential.
 */
import type {
  RealityInspectionReport,
} from "../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

/** Durable request fields never include credential or authentication state. */
export type CouncilWorkCheckpointRequest = Omit<
  CouncilDailyWorkRequest,
  "securityContext" | "realityInspection"
> & {
  readonly realityInspection?: RealityInspectionReport | null;
};

export type CouncilWorkCheckpointPhase =
  | "RUNNING"
  | "CONTINUATION_PENDING"
  | "COMPLETED"
  | "BLOCKED";

export interface CouncilWorkCheckpointEvidenceProvenance {
  readonly kind: "COUNCIL_WORK_CHECKPOINT_EVIDENCE_PROVENANCE";
  readonly resource: string;
  readonly checkpoint: string;
  readonly capturedAt: string;
  readonly authorityReasons: readonly string[];
}

export interface CouncilWorkCheckpointResult {
  readonly kind: "COUNCIL_DAILY_WORK_CHECKPOINT_RESULT";
  readonly checkpoint: string;
  readonly capturedAt: string;
  readonly assessment: "OBSERVED" | "PARTIAL" | "UNAVAILABLE";
  readonly severity: "INFO" | "WARNING" | "CRITICAL";
  readonly decisionReady: boolean;
  readonly evidenceAvailable: boolean;
  readonly authority: CouncilEvidenceAuthorityEvaluation;
  readonly evidenceProvenance: CouncilWorkCheckpointEvidenceProvenance;
  readonly nextWork: readonly CouncilDailyWorkNextItem[];
}

export interface CouncilWorkCheckpoint {
  readonly schemaVersion: 1;
  /** Identifies the original activation across continuation child work IDs. */
  readonly rootWorkId: string;
  /** Current request to replay using a newly validated SecurityContext. */
  readonly workId: string;
  readonly phase: CouncilWorkCheckpointPhase;
  readonly request: CouncilWorkCheckpointRequest;
  /** Metadata only: raw evidence content and SecurityContext are not persisted. */
  readonly result: CouncilWorkCheckpointResult | null;
  readonly updatedAt: string;
}

export interface CouncilWorkCheckpointStore {
  save(checkpoint: CouncilWorkCheckpoint): Promise<void>;
  loadActive(): Promise<CouncilWorkCheckpoint | null>;
}
