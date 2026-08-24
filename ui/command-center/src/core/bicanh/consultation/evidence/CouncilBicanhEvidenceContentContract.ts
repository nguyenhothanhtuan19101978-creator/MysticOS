export interface CouncilBicanhEvidenceContentRequest {
  readonly requester: string;
}

export interface CouncilBicanhEvidenceContentResponse {
  readonly source: "BICANH";
  readonly capability: "GET_CONTENT";
  readonly available: boolean;
  readonly content: unknown;
  readonly retrievedAt: string;
}
