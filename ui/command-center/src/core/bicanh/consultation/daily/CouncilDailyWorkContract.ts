import type {
  EvidenceContentSnapshot,
} from "../../evidence/content/EvidenceContentContract";


import type {
  CouncilBicanhEvidenceContentResponse,
} from "../evidence/CouncilBicanhEvidenceContentContract";


import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../evidence/CouncilEvidenceAuthorityEvaluatorContract";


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