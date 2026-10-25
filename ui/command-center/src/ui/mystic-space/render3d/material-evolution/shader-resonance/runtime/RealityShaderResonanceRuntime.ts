import type { RealityShaderResonanceState } from "../contracts/RealityShaderResonanceState";

export class RealityShaderResonanceRuntime {
  bind(
    energyIntensity: number,
    memoryResonance: number,
    evolutionLevel: number,
  ): RealityShaderResonanceState {
    return {
      emissiveIntensity: energyIntensity,

      metalness: Math.min(1, evolutionLevel / 10),

      roughness: Math.max(0.1, 1 - memoryResonance),

      energyGlow: energyIntensity,

      resonanceLevel: (energyIntensity + memoryResonance) / 2,
    };
  }
}
