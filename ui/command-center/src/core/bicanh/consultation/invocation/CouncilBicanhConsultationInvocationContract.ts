import type {
  BicanhQuestionKind,
  BicanhConsultationResponse,
} from "../BicanhConsultationContract";

export interface CouncilBicanhConsultationInvocationRequest {
  readonly requester: string;
  readonly question: string;
  readonly kind: BicanhQuestionKind;
}

export interface CouncilBicanhConsultationInvocationResponse {
  readonly invoked: boolean;
  readonly requester: string;
  readonly consultation: BicanhConsultationResponse;
}