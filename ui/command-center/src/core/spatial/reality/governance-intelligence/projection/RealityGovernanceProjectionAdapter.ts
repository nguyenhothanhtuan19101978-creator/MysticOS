interface RealityGovernanceInsight {
  recommendation: string;
  alignmentScore: number;
  riskScore: number;
  timestamp: number;
}

export class RealityGovernanceProjectionAdapter {
  static project(insight: RealityGovernanceInsight) {
    return {
      status: insight.recommendation,
      alignment: insight.alignmentScore,
      risk: insight.riskScore,
      timestamp: insight.timestamp,
    };
  }
}