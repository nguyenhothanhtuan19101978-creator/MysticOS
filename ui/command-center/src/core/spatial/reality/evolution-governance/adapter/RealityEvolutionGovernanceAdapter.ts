interface RealityEvolutionDecision {
  decision: string;
  approved: boolean;
  reason: string;
  timestamp: number;
}

export class RealityEvolutionGovernanceAdapter {
  static adapt(decision: RealityEvolutionDecision) {
    return {
      status: decision.decision,
      approved: decision.approved,
      reason: decision.reason,
      timestamp: decision.timestamp,
    };
  }
}