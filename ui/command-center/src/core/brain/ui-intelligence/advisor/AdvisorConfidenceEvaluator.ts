export class AdvisorConfidenceEvaluator {
  evaluate(confidence: number) {
    return {
      reviewRequired: confidence < 0.95,

      confidence,
    };
  }
}
