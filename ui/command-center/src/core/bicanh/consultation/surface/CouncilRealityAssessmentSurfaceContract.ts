import type {
  CouncilBicanhRealityAssessmentResponse,
} from "../evidence/CouncilBicanhRealityAssessmentContract";


export interface CouncilRealityAssessmentSurfaceRequest {

  readonly requester:
    string;


  readonly checkpoint:
    string;


  readonly resource?:
    string;

}


export interface CouncilRealityAssessmentSurfaceState {

  readonly status:
    "READY"
    | "ERROR";


  readonly assessment:
    CouncilBicanhRealityAssessmentResponse
    | null;


  readonly error:
    string
    | null;


  readonly updatedAt:
    string;

}