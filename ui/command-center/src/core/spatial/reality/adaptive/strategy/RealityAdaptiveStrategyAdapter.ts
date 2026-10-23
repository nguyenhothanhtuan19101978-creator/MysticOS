interface AdaptiveStrategyProposal {
  adaptation: string;
  confidence: number;
  timestamp: number;
}

export class RealityAdaptiveStrategyAdapter {
  static adapt(proposal: AdaptiveStrategyProposal) {
    return {
      strategy: proposal.adaptation,
      confidence: proposal.confidence,
      timestamp: proposal.timestamp,
    };
  }
}