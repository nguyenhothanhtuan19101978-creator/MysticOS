import type { RealitySpatialCivilizationState } from "../contracts/RealitySpatialCivilizationState";

export class RealitySpatialCivilizationRuntime {
  evolve(
    awareness: number,

    memory: number,

    adaptation: number,
  ): RealitySpatialCivilizationState {
    const civilization = (awareness + memory + adaptation) / 3;

    let state = "FORMATION";

    if (civilization >= 0.8) {
      state = "AUTONOMOUS_CIVILIZATION";
    } else if (civilization >= 0.5) {
      state = "DEVELOPING_CIVILIZATION";
    }

    return {
      civilizationId: "reality-autonomous-spatial-civilization",

      worldSource: "spatial-consciousness-command-center",

      populationAwareness: awareness,

      civilizationMemory: memory,

      civilizationState: state,
    };
  }
}
