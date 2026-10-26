import type { MysticOSRealityArbitrationDecisionContract } from "./MysticOSRealityArbitrationDecisionContract";

export class MysticOSRealityArbitrationRuntime {
  private history: MysticOSRealityArbitrationDecisionContract[] = [];

  record(decision: MysticOSRealityArbitrationDecisionContract) {
    this.history.push(decision);
  }

  getHistory(): MysticOSRealityArbitrationDecisionContract[] {
    return this.history;
  }
}
