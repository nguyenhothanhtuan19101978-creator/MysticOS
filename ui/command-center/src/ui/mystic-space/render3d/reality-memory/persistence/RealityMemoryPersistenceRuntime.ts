import { RealityMemoryPersistenceStore } from "./RealityMemoryPersistenceStore";

export class RealityMemoryPersistenceRuntime {
  private store = new RealityMemoryPersistenceStore();

  commit(memory: any) {
    this.store.save({
      historicalMemory: memory.historicalDepth,

      experienceMemory: memory.experienceAccumulation,

      spatialMemory: memory.spatialMemory,

      continuityScore: memory.memoryResonance,
    });

    return this.store.load();
  }

  restore() {
    return this.store.load();
  }
}
