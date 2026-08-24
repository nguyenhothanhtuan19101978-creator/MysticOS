import type {
  CouncilBicanhRealityAssessmentResponse,
} from "./CouncilBicanhRealityAssessmentContract";


export interface CouncilBicanhEvidenceDecisionContextRequest {
  readonly requester: string;
  readonly checkpoint: string;
  readonly question: string;
}


export interface CouncilBicanhEvidenceDecisionContextResponse {

  readonly kind:
    "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT";


  readonly checkpoint: string;


  readonly question: string;


  readonly assessment:
    CouncilBicanhRealityAssessmentResponse;


  readonly decisionReadiness:
    | "READY"
    | "LIMITED"
    | "BLOCKED";


  readonly constraints:
    readonly string[];


  readonly guidance:
    string;


  readonly createdAt:
    string;
}