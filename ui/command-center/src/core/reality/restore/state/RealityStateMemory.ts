
export class RealityStateMemory {
  private snapshot: object | null = null;

  save(state: object): void {
    this.snapshot = {
      ...state,
      timestamp: new Date().toISOString(),
    };
  }

  restore(): object | null {
    return this.snapshot;
  }
}
