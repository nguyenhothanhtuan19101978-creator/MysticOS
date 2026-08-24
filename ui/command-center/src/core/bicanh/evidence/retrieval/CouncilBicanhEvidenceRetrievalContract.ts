export interface CouncilBicanhEvidenceRetrievalRequest {
  readonly requester: string;

  readonly resource:
    string;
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