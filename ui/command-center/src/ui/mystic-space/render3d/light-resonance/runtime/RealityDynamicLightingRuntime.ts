import type { RealityDynamicLightingState } from "../contracts/RealityDynamicLightingState";

export class RealityDynamicLightingRuntime {
  generate(
    energy: number,

    resonance: number,
  ): RealityDynamicLightingState {
    return {
      intensity: Math.min(2, energy * 1.5),

      colorTemperature: 6500 - resonance * 1000,

      energyPulse: energy * resonance,

      resonance,
    };
  }
}
