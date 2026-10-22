import { BrainModuleRegistry } from "./BrainModuleRegistry";

import { ReasoningPipeline } from "./ReasoningPipeline";

export class UIConsciousnessCoordinator {
  registry = new BrainModuleRegistry();

  pipeline = new ReasoningPipeline();

  coordinate(signal: string) {
    return {
      activeModules: this.registry.getModules(),

      reasoning: this.pipeline.execute(signal),

      decision: "ARCHITECT_REVIEW_REQUIRED",
    };
  }
}
