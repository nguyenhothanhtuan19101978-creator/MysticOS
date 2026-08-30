import type {
  CouncilBicanhEvidenceDecisionContext,
} from "./CouncilBicanhEvidenceDecisionContextContract";


export interface CouncilBicanhAutonomousEvidenceWorkProvenanceRequest {

  readonly requester:
    string;

  readonly checkpoint:
    string;

  readonly question:
    string;

  readonly resource?:
    string;

}


export interface CouncilBicanhAutonomousEvidenceWorkProvenance {

  readonly kind:
    "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE";

  readonly checkpoint:
    string;

  readonly requester:
    string;

  readonly question:
    string;

  readonly assessment:
    CouncilBicanhEvidenceDecisionContext["assessment"];

  readonly severity:
    CouncilBicanhEvidenceDecisionContext["severity"];

  readonly decisionReady:
    boolean;

  readonly evidenceAvailable:
    boolean;

  readonly sources:
    readonly string[];

  readonly createdAt:
    string;
    readonly workId:
  string;

readonly objective:
  string;

}
