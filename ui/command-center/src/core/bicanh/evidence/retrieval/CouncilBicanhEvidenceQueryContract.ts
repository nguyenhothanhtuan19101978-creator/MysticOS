export interface CouncilBicanhEvidenceQueryRequest {

  readonly requester:
    string;

  readonly query:
    string;

}


export interface CouncilBicanhEvidenceQueryMatch {

  readonly resource:
    string;

  readonly relevance:
    number;

}


export interface CouncilBicanhEvidenceQueryResponse {

  readonly source:
    "BICANH";

  readonly capability:
    "QUERY_FILE_EVIDENCE";

  readonly available:
    boolean;

  readonly query:
    string;

  readonly matches:
    readonly CouncilBicanhEvidenceQueryMatch[];

  readonly retrievedAt:
    string;

}