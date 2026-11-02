import { RefinementEngine } from "../engine/RefinementEngine";

export class CommandCenterRefinementRuntime {
  private engine = new RefinementEngine();

  refine() {
    return this.engine.analyze();
  }
}
