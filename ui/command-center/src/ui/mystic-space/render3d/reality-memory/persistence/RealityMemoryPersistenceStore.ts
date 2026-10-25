import type { RealityMemoryPersistenceState } from "../contracts/RealityMemoryPersistenceState";

export class RealityMemoryPersistenceStore {
  private state: RealityMemoryPersistenceState;

  constructor() {
    this.state = {
      worldId: "mystic-reality-world",

      memoryVersion: 1,

      lastUpdated: Date.now(),

      historicalMemory: 0,

      experienceMemory: 0,

      spatialMemory: 0,

      continuityScore: 0,
    };
  }

  save(state: Partial<RealityMemoryPersistenceState>) {
    this.state = {
      ...this.state,

      ...state,

      memoryVersion: this.state.memoryVersion + 1,

      lastUpdated: Date.now(),
    };
  }

  load() {
    return this.state;
  }
}
