import { RefinementEngine } from "../engine/RefinementEngine";

export class CommandCenterRefinementRuntime {
  private engine = new RefinementEngine();

  refine(review: unknown) {
    return this.engine.analyze(
      Array.isArray(review) ? review : [review],
    );
  }
}