import type {
  BicanhQuestionKind,
} from "../BicanhConsultationContract";

export interface CouncilConsultationSurfaceRequest {
  readonly requester: string;
  readonly question: string;
  readonly kind: BicanhQuestionKind;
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

  readonly answer: string | null;

  readonly references: readonly string[];

  readonly grounded: boolean;

  readonly createdAt: string | null;
}