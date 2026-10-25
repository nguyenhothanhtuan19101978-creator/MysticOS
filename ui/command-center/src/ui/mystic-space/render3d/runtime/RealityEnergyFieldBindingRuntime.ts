import type { RealityEnergyFieldBinding } from "../contracts/RealityEnergyFieldBinding";

export class RealityEnergyFieldBindingRuntime {
  bind(energy: number): RealityEnergyFieldBinding {
    return {
      energy,

      intensity: Math.min(1, energy),

      radius: 2 + energy * 5,

      pulse: energy * 10,
    };
  }
}
