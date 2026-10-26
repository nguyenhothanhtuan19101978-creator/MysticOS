import type { RealityAdaptiveProposal } from "../RealityAdaptiveProposal";

export class RealityAdaptiveExecutionBoundary {
  static validate(proposal: RealityAdaptiveProposal) {
    return {
      allowed: proposal.requiresGovernance ? false : true,
      requiresReview: proposal.requiresGovernance,
      proposal
    };
  }
}
