interface AdaptiveExecutionProposal {
  requiresGovernance: boolean;
  [key: string]: unknown;
}

export class RealityAdaptiveExecutionBoundary {
  static validate(proposal: AdaptiveExecutionProposal) {
    return {
      allowed: !proposal.requiresGovernance,
      requiresReview: proposal.requiresGovernance,
      proposal,
    };
  }
}