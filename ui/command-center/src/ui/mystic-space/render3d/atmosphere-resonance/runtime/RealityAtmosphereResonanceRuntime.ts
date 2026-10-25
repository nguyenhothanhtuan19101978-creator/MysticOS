import type { RealityAtmosphereResonanceState } from "../contracts/RealityAtmosphereResonanceState";

export class RealityAtmosphereResonanceRuntime {
  generate(
    energy: number,

    lighting: number,
  ): RealityAtmosphereResonanceState {
    const resonance = (energy + lighting) / 2;

    return {
      density: 0.2 + resonance * 0.8,

      mistIntensity: resonance,

      ambientGlow: lighting * 1.2,

      resonance,

      energyFlow: energy,
    };
  }
}
