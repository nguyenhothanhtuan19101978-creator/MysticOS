import type {
  BicanhQuestionKind,
  BicanhConsultationResponse,
} from "../BicanhConsultationContract";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

import type {
  SecurityEnforcementResult,
} from "../../../security/enforcement/SecurityEnforcementTypes";

export interface CouncilConsultationChannelRequest {

  readonly requester: string;

  readonly question: string;

  readonly kind: BicanhQuestionKind;
  readonly resource?:
  string;

  readonly securityContext:
    SecurityContext | null;

}

export interface CouncilConsultationChannelResponse {

  readonly channel:
    "COUNCIL_BICANH_CONSULTATION";

  readonly accepted:
    boolean;

  readonly requester:
    string;

  readonly question:
    string;

  readonly security:
    SecurityEnforcementResult;

  readonly consultation:
    BicanhConsultationResponse;

  readonly respondedAt:
    string;

}

export const COUNCIL_BICANH_CONSULTATION_QUERY =
  "bicanh.council.consultation.query";