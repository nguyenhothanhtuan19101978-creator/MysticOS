import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";
export interface CouncilBicanhAutonomousEvidenceWorkProvenanceRequest {

  readonly workId:
    string;

  readonly objective:
    string;

  readonly requester:
    string;

  readonly checkpoint:
    string;

  readonly question:
    string;

  readonly resource?:
    string;
  readonly securityContext:
    SecurityContext;  
}


export interface CouncilBicanhAutonomousEvidenceWorkProvenance {

  readonly kind:
    "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE";

  readonly workId:
    string;

  readonly objective:
    string;

  readonly checkpoint:
    string;

  readonly requester:
    string;

  readonly question:
    string;

  readonly assessment:
    string;

  readonly severity:
    string;

  readonly decisionReady:
    boolean;

  readonly evidenceAvailable:
    boolean;

  readonly sources:
    readonly string[];

  readonly createdAt:
    string;
}