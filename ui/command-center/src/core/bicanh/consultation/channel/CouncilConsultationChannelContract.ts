import type {
  BicanhQuestionKind,
  BicanhConsultationResponse,
} from "../BicanhConsultationContract";

export interface CouncilConsultationChannelRequest {
  readonly requester: string;
  readonly question: string;
  readonly kind: BicanhQuestionKind;
}

export interface CouncilConsultationChannelResponse {
  readonly channel:
    "COUNCIL_BICANH_CONSULTATION";

  readonly accepted: boolean;

  readonly requester: string;

  readonly question: string;

  readonly consultation:
    BicanhConsultationResponse;

  readonly respondedAt: string;
}

export const COUNCIL_BICANH_CONSULTATION_QUERY =
  "bicanh.council.consultation.query";