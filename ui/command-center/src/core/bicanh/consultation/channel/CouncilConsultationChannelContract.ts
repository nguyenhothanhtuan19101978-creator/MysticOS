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
import type {
  CouncilEvidenceRequest,
} from "../evidence/CouncilEvidenceRequestContract";

import type {
  CouncilEvidenceResponse,
} from "../evidence/CouncilEvidenceResponseContract";
export interface CouncilEvidenceRequestChannelRequest
  extends CouncilEvidenceRequest {

  readonly securityContext:
    SecurityContext | null;

}


export interface CouncilEvidenceRequestChannelResponse
  extends CouncilEvidenceResponse {

  readonly security:
    SecurityEnforcementResult;

}
export const COUNCIL_EVIDENCE_REQUEST_QUERY =
  "bicanh.council.evidence.request";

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