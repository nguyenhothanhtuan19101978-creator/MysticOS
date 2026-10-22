import { UICivilizationEvolutionCore } from "../evolution/UICivilizationEvolutionCore";

export class CivilizationBrainRuntime {
  private core = new UICivilizationEvolutionCore();

  run(trigger: string) {
    return this.core.evolve(trigger);
  }
}
