import type {
  EvidenceContentSnapshot,
} from "../../evidence/content/EvidenceContentContract";

import type {
  CouncilBicanhEvidenceContentResponse,
} from "../evidence/CouncilBicanhEvidenceContentContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../evidence/CouncilEvidenceAuthorityEvaluatorContract";

import type {
  RealityInspectionReport,
} from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

import type {
  CouncilDecisionContext,
} from "../../../council/work/CouncilDecisionContextContract";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


export type CouncilDailyWorkPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";


export interface CouncilDailyWorkNextItem {

  readonly id:
    string;

  readonly title:
    string;

  readonly reason:
    string;

  readonly priority:
    CouncilDailyWorkPriority;

  readonly evidenceBasis:
    string[];

  readonly decisionRequired:
    boolean;

}


export interface CouncilDailyWorkReality {

  readonly assessment:
    string;

  readonly severity:
    string;

  readonly decisionReady:
    boolean;

  readonly evidenceAvailable:
    boolean;

  /**
   * Reality inspection produced by an earlier
   * INSPECT-REALITY continuation.
   *
   * This is an active Reality observation result.
   *
   * It is intentionally separate from:
   *
   *   - GET_RUNTIME
   *   - evidenceContent
   *   - evidenceSnapshot
   *   - Decision Context authority
   */
  readonly inspection?:
    RealityInspectionReport
    | null;

}


export interface CouncilDailyWorkChanges {

  readonly items:
    string[];

}


export interface CouncilDailyWorkDecisions {

  readonly items:
    string[];

}


export interface CouncilDailyWorkRisks {

  readonly items:
    string[];

}


export interface CouncilDailyWorkRequest {

  readonly requester:
    string;

  readonly workId:
    string;

  readonly objective:
    string;

  readonly question:
    string;

  readonly checkpoint:
    string;

  readonly resource?:
    string;

  /**
   * Request-scoped SecurityContext.
   *
   * This context is created upstream and MUST be preserved
   * unchanged through Daily Work → Autonomous Evidence Work
   * → Evidence Acquisition → Evidence Request.
   *
   * Daily Work MUST NOT create or recover a context from
   * global security state.
   */
  readonly securityContext:
    SecurityContext;

  /**
   * Reality evidence produced by an earlier
   * INSPECT-REALITY continuation.
   *
   * Council Work carries this result into the
   * next Daily Work iteration.
   */
  readonly realityInspection?:
    RealityInspectionReport;

  /** Prevents a stale Council worker from advancing to another side effect. */
  readonly assertExecutionLease?: () => void;

}


export interface CouncilDailyWorkResponse {

  readonly kind:
    "COUNCIL_DAILY_WORK";

  readonly workId:
    string;

  readonly objective:
    string;

  readonly checkpoint:
    string;

  readonly capturedAt:
    string;

  readonly authority:
    CouncilEvidenceAuthorityEvaluation;

  /**
   * Unified Council Decision Context assembled from the
   * canonical Evidence Decision Context plus any Reality
   * Inspection result produced through the Consultation Channel.
   */
  readonly decisionContext:
    CouncilDecisionContext;

  readonly reality:
    CouncilDailyWorkReality;

  readonly changes:
    CouncilDailyWorkChanges;

  readonly decisions:
    CouncilDailyWorkDecisions;

  readonly risks:
    CouncilDailyWorkRisks;

  readonly nextWork:
    CouncilDailyWorkNextItem[];

  /**
   * Authoritative evidence consumed by Council.
   *
   * Daily Work does not fabricate or independently retrieve
   * evidence. It consumes the canonical evidence substrate
   * produced upstream.
   */
  readonly evidenceContent:
    | CouncilBicanhEvidenceContentResponse
    | null;

  readonly evidenceSnapshot:
    | EvidenceContentSnapshot
    | null;

  readonly fileEvidenceContent:
    string;

  readonly evidenceAvailable:
    boolean;

}