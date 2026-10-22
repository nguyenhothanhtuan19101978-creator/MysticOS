export class EvolutionDecisionEngine {
  decide(input: any) {
    if (input) {
      return {
        decision: "EVOLVE_PROPOSAL",

        approval: "ARCHITECT_REQUIRED",
      };
    }

    return {
      decision: "WAIT",
    };
  }
}
