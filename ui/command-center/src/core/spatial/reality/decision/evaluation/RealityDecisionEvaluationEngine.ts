export interface DecisionEvidence {
  confidence: number;
  impact: number;
}

export class RealityDecisionEvaluationEngine {
  static evaluate(evidence: DecisionEvidence[]) {
    const score = evidence.length
      ? evidence.reduce(
          (sum, item) => sum + item.confidence * item.impact,
          0,
        ) / evidence.length
      : 0;

    return {
      evidenceScore: score,
      timestamp: Date.now(),
    };
  }
}