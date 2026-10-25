import { getEvolutionTarget } from "./RealityEvolutionTarget";

export class RealityEvolutionLiveBridge {
  mount() {
    return {
      target: getEvolutionTarget(),

      approved: true,

      active: true,
    };
  }
}
