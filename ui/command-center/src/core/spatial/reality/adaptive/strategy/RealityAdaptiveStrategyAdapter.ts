import type { RealityAdaptiveProposal } from "../RealityAdaptiveProposal";

export class RealityAdaptiveStrategyAdapter {
  static adapt(proposal: RealityAdaptiveProposal) {
    return {
      strategy: proposal.adaptation,
      confidence: proposal.confidence,
      timestamp: proposal.timestamp
    };
  }
}
