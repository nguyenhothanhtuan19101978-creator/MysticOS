import type { RealityEnvironmentFeedbackState } from "../contracts/RealityEnvironmentFeedbackState";

export class RealityEnvironmentFeedbackRuntime {
  generate(
    atmosphere: number,

    energy: number,

    adaptation: number,
  ): RealityEnvironmentFeedbackState {
    const resonance = (atmosphere + energy + adaptation) / 3;

    return {
      environmentalHealth: Math.min(1, resonance),

      adaptationLevel: adaptation,

      resonance,

      worldResponse: resonance * energy,

      evolutionSignal: resonance * adaptation,
    };
  }
}
