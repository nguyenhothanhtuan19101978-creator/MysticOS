import type { ProceduralEnvironmentState } from "../contracts/ProceduralEnvironmentState";

export class ProceduralEnvironmentGenerator {
  generate(seed: number): ProceduralEnvironmentState {
    return {
      seed,

      zones: ["temple", "realm", "knowledge", "intelligence"],

      density: 0.75,
    };
  }
}
