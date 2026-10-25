import type { RealitySpatialCivilizationMemoryState } from "../contracts/RealitySpatialCivilizationMemoryState";

export class RealitySpatialCivilizationMemoryRuntime {
  synchronize(
    civilization: number,

    history: number,

    awareness: number,
  ): RealitySpatialCivilizationMemoryState {
    const continuity = (civilization + history + awareness) / 3;

    let state = "DISCONNECTED";

    if (continuity >= 0.8) {
      state = "LIVING_MEMORY";
    } else if (continuity >= 0.5) {
      state = "SYNCING_MEMORY";
    }

    return {
      memoryId: "reality-spatial-civilization-memory-network",

      civilizationSource: "spatial-civilization-layer",

      memoryCapacity: civilization,

      historicalContinuity: continuity,

      memoryState: state,
    };
  }
}
