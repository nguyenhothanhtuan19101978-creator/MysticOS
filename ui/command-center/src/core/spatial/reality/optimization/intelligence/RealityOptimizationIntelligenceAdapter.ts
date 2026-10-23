interface RealityOptimizationProposal {
  civilizationId: string;
  optimization: string;
  expectedGain: number;
  confidence: number;
  timestamp: number;
}

export class RealityOptimizationIntelligenceAdapter {
  static adapt(proposal: RealityOptimizationProposal) {
    return {
      civilizationId: proposal.civilizationId,
      optimization: proposal.optimization,
      gain: proposal.expectedGain,
      confidence: proposal.confidence,
      timestamp: proposal.timestamp,
    };
  }
}