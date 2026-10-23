export interface RealityArbitrationDecision {
  [key: string]: unknown;
}

export class MysticOSRealityArbitrationRuntime {
  private history: RealityArbitrationDecision[] = [];

  record(decision: RealityArbitrationDecision): void {
    this.history.push(decision);
  }

  getHistory(): RealityArbitrationDecision[] {
    return this.history;
  }
}