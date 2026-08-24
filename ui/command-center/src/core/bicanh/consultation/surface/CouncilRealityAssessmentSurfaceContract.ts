import type {
  CouncilBicanhRealityAssessmentResponse,
} from "../evidence/CouncilBicanhRealityAssessmentContract";


export interface CouncilRealityAssessmentSurfaceRequest {
  readonly requester: string;
  readonly checkpoint: string;
}


export interface CouncilRealityAssessmentSurfaceState {

  readonly status:
    | "IDLE"
    | "LOADING"
    | "READY"
    | "ERROR";


  readonly assessment:
    | CouncilBicanhRealityAssessmentResponse
    | null;


  readonly error:
    | string
    | null;


  readonly updatedAt:
    | string
    | null;
}