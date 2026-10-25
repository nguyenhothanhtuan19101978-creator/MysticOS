export interface RealityMemoryPersistenceState {
  worldId: string;

  memoryVersion: number;

  lastUpdated: number;

  historicalMemory: number;

  experienceMemory: number;

  spatialMemory: number;

  continuityScore: number;
}
