export interface CouncilBicanhEvidenceResourceDiscoveryRequest {
  readonly requester: string;
  readonly workId: string;
  readonly objective: string;
  readonly question: string;
  readonly checkpoint: string;
}

export interface CouncilBicanhEvidenceResourceCandidate {
  readonly resource: string;
  readonly relevance: number;
  readonly reason: string;
}

export interface CouncilBicanhEvidenceResourceDiscoveryResponse {
  readonly source: "BICANH";
  readonly capability: "DISCOVER_EVIDENCE_RESOURCE";
  readonly available: boolean;
  readonly query: string;
  readonly candidates: readonly CouncilBicanhEvidenceResourceCandidate[];
  readonly discoveredAt: string;
}

export interface CouncilBicanhEvidenceResourceDiscovery {
  discover(
    request: CouncilBicanhEvidenceResourceDiscoveryRequest,
  ): Promise<CouncilBicanhEvidenceResourceDiscoveryResponse>;
}
