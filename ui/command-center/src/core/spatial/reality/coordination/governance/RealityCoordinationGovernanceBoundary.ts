interface CoordinationProposal {
  requiresGovernance: boolean;
  [key: string]: unknown;
}

export class RealityCoordinationGovernanceBoundary {
  static validate(proposal: CoordinationProposal) {
    return {
      approved: false as const,
      requiresReview: proposal.requiresGovernance,
      reason: "coordination requires governance approval",
      proposal,
    };
  }
}