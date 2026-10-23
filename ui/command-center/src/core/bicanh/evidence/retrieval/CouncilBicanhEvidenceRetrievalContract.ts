import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes.js";


export interface CouncilBicanhEvidenceRetrievalRequest {
  readonly requester:
    string;

  readonly resource:
    string;

  /**
   * Request-scoped security context.
   *
   * This context MUST be propagated from
   * Council → Consultation Channel → Evidence Retrieval.
   *
   * No global SecurityContext fallback is permitted.
   */
  readonly securityContext:
    SecurityContext;
}


export interface CouncilBicanhEvidenceFileEvidence {
  readonly kind:
    "FILE_CONTENT";

  readonly resource:
    string;

  readonly content:
    string;

  readonly capturedAt:
    string;
}


export interface CouncilBicanhEvidenceRetrievalResponse {

  readonly source:
    "BICANH";

  readonly capability:
    "GET_FILE_EVIDENCE";

  readonly available:
    boolean;

  readonly evidence:
    CouncilBicanhEvidenceFileEvidence | null;

  readonly retrievedAt:
    string;
}