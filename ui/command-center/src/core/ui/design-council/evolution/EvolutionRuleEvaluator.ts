interface EvolutionProposal {
  confidence: number;
}

export class EvolutionRuleEvaluator {
  evaluate(proposal: EvolutionProposal) {
    if (proposal.confidence >= 0.7) {
      return {
        allowed: true,
        status: "READY_FOR_ARCHITECT_REVIEW",
      };
    }

    return {
      allowed: false,
      status: "REJECTED",
    };
  }
}