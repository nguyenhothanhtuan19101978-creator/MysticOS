import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


export interface CouncilBicanhEvidenceContentRequest {
  readonly requester:
    string;

  readonly securityContext:
    SecurityContext;
}


export interface CouncilBicanhEvidenceContentResponse {
  readonly source:
    "BICANH";

  readonly capability:
    "GET_CONTENT";

  readonly available:
    boolean;

  readonly content:
    unknown;

  readonly retrievedAt:
    string;
}