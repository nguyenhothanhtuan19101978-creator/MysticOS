import type { RealityDecisionEvidence } from "../RealityDecisionEvidence";

export class RealityDecisionEvaluationEngine {
  static evaluate(evidence: RealityDecisionEvidence[]): {
    evidenceScore: number;
    timestamp: number;
  } {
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
