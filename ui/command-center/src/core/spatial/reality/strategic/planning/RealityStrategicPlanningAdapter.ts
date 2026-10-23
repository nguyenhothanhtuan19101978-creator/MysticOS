interface RealityStrategicRecommendation {
  strategy: string;
  confidence: number;
  evidence: unknown;
  timestamp: number;
}

export class RealityStrategicPlanningAdapter {
  static adapt(recommendation: RealityStrategicRecommendation) {
    return {
      strategy: recommendation.strategy,
      confidence: recommendation.confidence,
      evidence: recommendation.evidence,
      timestamp: recommendation.timestamp
    };
  }
}