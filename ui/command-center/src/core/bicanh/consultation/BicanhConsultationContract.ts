import type {
 ConsultationEvidenceGrounding,
} from "./grounding/ConsultationEvidenceGroundingContract";

import type {
  SecurityContext,
} from "../../security/context/SecurityContextTypes";

export type BicanhQuestionKind =
  | "HOW"
  | "WHERE"
  | "WHY"
  | "STATUS"
  | "EVIDENCE"
  | "GET_CONTENT";


export interface BicanhConsultationRequest {

  readonly requester:
    string;

  readonly question:
    string;

  readonly kind:
    BicanhQuestionKind;

  readonly resource:
    string;

  readonly securityContext?:
    SecurityContext | null;

}


export interface BicanhConsultationResponse {

 readonly source:
 "BICANH";

 readonly question:
 string;

 readonly answer:
 string;

 readonly references:
 readonly string[];

 readonly grounding:
 ConsultationEvidenceGrounding;

 readonly createdAt:
 string;

}