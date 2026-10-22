import { EvolutionCycleManager } from "./EvolutionCycleManager";

import { CivilizationStateAnalyzer } from "./CivilizationStateAnalyzer";

import { EvolutionDecisionEngine } from "./EvolutionDecisionEngine";

export class UICivilizationEvolutionCore {
  cycle = new EvolutionCycleManager();

  state = new CivilizationStateAnalyzer();

  decision = new EvolutionDecisionEngine();

  evolve(trigger: string) {
    const cycle = this.cycle.createCycle(trigger);

    return {
      cycle,

      state: this.state.analyze(),

      decision: this.decision.decide(cycle),
    };
  }
}
