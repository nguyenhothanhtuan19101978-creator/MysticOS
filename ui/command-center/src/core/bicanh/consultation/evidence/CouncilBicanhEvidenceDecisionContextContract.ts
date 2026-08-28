import type {
  EvidenceContentSnapshot,
} from "../../evidence/content/EvidenceContentContract";


export type CouncilBicanhEvidenceDecisionAssessment =
  | "OBSERVED"
  | "PARTIAL"
  | "UNAVAILABLE";


export type CouncilBicanhEvidenceDecisionSeverity =
  | "INFO"
  | "WARNING"
  | "CRITICAL";


export interface CouncilBicanhEvidenceDecisionContextRequest {

  readonly requester:
    string;

  readonly checkpoint:
    string;

  readonly question:
    string;

}


export interface CouncilBicanhEvidenceDecisionContextResponse {

  readonly kind:
    "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT";

  readonly checkpoint:
    string;

  readonly assessment:
    CouncilBicanhEvidenceDecisionAssessment;

  readonly severity:
    CouncilBicanhEvidenceDecisionSeverity;

  readonly question:
    string;

  readonly decisionReady:
    boolean;

  readonly dashboardSnapshot:
    EvidenceContentSnapshot | null;

  readonly fileEvidenceContent:
    string | null;

  readonly createdAt:
    string;

}


/*
 * Canonical Decision Context
 *
 * 014.3
 * 014.4
 * 014.5
 *
 * Provenance and Working Memory consume this
 * canonical context rather than redefining it.
 */
export type CouncilBicanhEvidenceDecisionContext =
  CouncilBicanhEvidenceDecisionContextResponse;