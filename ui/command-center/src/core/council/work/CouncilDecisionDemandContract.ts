export interface CouncilDecisionDemand {
  readonly demandId: string;
  readonly requester: string;
  readonly question: string;
  readonly reason: string;
}

export interface CouncilDecisionDemandFormationInput {
  readonly demandId: string;
  readonly requester: string;
  readonly question: string;
  readonly reason: string;
}

export interface CouncilDecisionDemandFormationResult {
  readonly demand: CouncilDecisionDemand;
}
