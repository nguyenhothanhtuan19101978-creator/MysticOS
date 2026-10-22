export class SimulationOutcomeEvaluator {
  evaluate(impact: any) {
    return {
      approved: impact.confidence > 0.7,

      recommendation: "Proceed to Architect Review",
    };
  }
}
