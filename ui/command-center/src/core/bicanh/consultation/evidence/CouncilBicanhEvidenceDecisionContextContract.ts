import type {
  EvidenceContentSnapshot,
} from "../../evidence/content/EvidenceContentContract";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type {
  CouncilBicanhRealityDiagnostics,
} from "./CouncilBicanhRealityAssessmentContract";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

import type {
  RealityInspectionReport,
} from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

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

  readonly workId?:
    string;

  readonly objective?:
    string;

  readonly checkpoint:
    string;

  readonly question:
    string;

  readonly resource?:
    string;

  readonly evidenceBundle?:
    CouncilBicanhEvidenceBundle;

  readonly securityContext:
    SecurityContext;
  readonly realityInspection?:
  RealityInspectionReport | null;


}


export interface CouncilBicanhEvidenceDecisionContextResponse {

  readonly kind:
    "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT";

  readonly requester:
    string;

  readonly workId:
    string;

  readonly objective:
    string;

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

  readonly realityDiagnostics:
    CouncilBicanhRealityDiagnostics;

  readonly dashboardSnapshot:
    EvidenceContentSnapshot | null;

  readonly fileEvidenceContent:
    string | null;
    
  readonly codeEvidence?:
  CouncilBicanhEvidenceBundle["codeEvidence"];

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
 * 015.x extends the context with
 * requester / workId / objective identity.
 *
 * Provenance and Working Memory consume this
 * canonical context rather than redefining it.
 */
export type CouncilBicanhEvidenceDecisionContext =
  CouncilBicanhEvidenceDecisionContextResponse;

