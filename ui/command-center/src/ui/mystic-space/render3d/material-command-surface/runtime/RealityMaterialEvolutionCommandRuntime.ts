import type { RealityMaterialEvolutionCommandState } from "../contracts/RealityMaterialEvolutionCommandState";

export class RealityMaterialEvolutionCommandRuntime {
  generate(
    resonance: number,

    environment: number,
  ): RealityMaterialEvolutionCommandState {
    const adaptation = (resonance + environment) / 2;

    let command = "STABLE";

    if (adaptation > 0.75) {
      command = "EVOLVE";
    } else if (adaptation < 0.35) {
      command = "RECOVER";
    }

    return {
      materialPhase: command,

      resonance,

      adaptation,

      evolutionCommand: command,

      confidence: adaptation,
    };
  }
}
