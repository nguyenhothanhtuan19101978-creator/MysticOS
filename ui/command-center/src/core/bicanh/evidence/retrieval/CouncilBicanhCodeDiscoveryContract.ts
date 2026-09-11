export interface CouncilBicanhCodeDiscoveryRequest {
  readonly question: string;
  readonly root?: string;
  readonly maxResults?: number;
}

export interface CouncilBicanhCodeDiscoveryResult {
  readonly path: string;
  readonly name: string;
  readonly matchedTerms: readonly string[];
}

export interface CouncilBicanhCodeDiscoveryResponse {
  readonly available: boolean;
  readonly root: string;
  readonly results: readonly CouncilBicanhCodeDiscoveryResult[];
  readonly discoveredAt: string;
}
