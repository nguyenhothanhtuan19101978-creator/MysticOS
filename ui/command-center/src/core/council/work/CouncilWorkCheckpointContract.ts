import type {
  CouncilDailyWorkNextItem,
  CouncilDailyWorkRequest,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract";

/**
 * Durable work metadata excludes request-scoped security state and raw Reality
 * Inspection payloads. A checkpoint is replay guidance and audit metadata, not
 * a credential or a reusable authorization grant.
 */
export type CouncilWorkCheckpointRequest = Omit<
  CouncilDailyWorkRequest,
  "securityContext" | "realityInspection"
> & {
  readonly realityInspection?: null;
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
  /** Grounded interpretation is persisted; raw evidence and screenshots are not. */
  readonly changes: readonly string[];
  readonly decisions: readonly string[];
  readonly risks: readonly string[];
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
  /** Atomic queue-claim validation + checkpoint write for durable workers. */
  saveFenced?(
    checkpoint: CouncilWorkCheckpoint,
    claim: import("./CouncilWorkIntentSource").CouncilWorkIntentClaim,
  ): Promise<boolean>;
  loadActive(): Promise<CouncilWorkCheckpoint | null>;
}
