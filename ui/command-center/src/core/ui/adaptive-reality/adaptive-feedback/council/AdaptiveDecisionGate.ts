interface AdaptiveDecisionReasoning {
  learning: string;
}

export class AdaptiveDecisionGate {
  approve(reasoning: AdaptiveDecisionReasoning) {
    return {
      decision: "ALLOW",
      reason: reasoning.learning,
    };
  }
}