import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

export interface CouncilRealityAssessmentSurfaceRequest {

  readonly requester:
    string;

  readonly checkpoint:
    string;

  readonly resource?:
    string;

  readonly securityContext:
    SecurityContext | null;

}

export interface CouncilRealityAssessmentSurfaceState {

  readonly status:
    | "IDLE"
    | "READY"
    | "ERROR";

  readonly assessment:
    | import("../evidence/CouncilBicanhRealityAssessmentContract")
        .CouncilBicanhRealityAssessmentResponse
    | null;

  readonly error:
    string | null;

  readonly updatedAt:
    string;

}
