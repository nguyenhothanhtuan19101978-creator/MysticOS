export interface BicanhFileRetrievalRequest {

  readonly requester:
    string;

  readonly path:
    string;

}


export interface BicanhFileContentEvidence {

  readonly kind:
    "BICANH_FILE_CONTENT_EVIDENCE";

  readonly source:
    "BICANH";

  readonly path:
    string;

  readonly available:
    boolean;

  readonly content:
    string | null;

  readonly capturedAt:
    string;

}