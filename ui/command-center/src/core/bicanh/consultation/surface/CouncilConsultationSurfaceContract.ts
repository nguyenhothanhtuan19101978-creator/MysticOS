import type {
  BicanhQuestionKind,
} from "../BicanhConsultationContract";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

export interface CouncilConsultationSurfaceRequest {

  readonly requester:
    string;

  readonly question:
    string;

  readonly kind:
    BicanhQuestionKind;

  readonly securityContext:
    SecurityContext | null;

}

export interface CouncilConsultationSurfaceState {

  readonly status:
    | "IDLE"
    | "ASKING"
    | "ANSWERED"
    | "ERROR";

  readonly request:
    | CouncilConsultationSurfaceRequest
    | null;

  readonly answer:
    string | null;

  readonly references:
    readonly string[];

  readonly grounded:
    boolean;

  readonly createdAt:
    string | null;

}