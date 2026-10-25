import { RealityWorldAdaptationRuntime } from "../runtime/RealityWorldAdaptationRuntime";

import type { RealityWorldAdaptationState } from "../runtime/RealityWorldAdaptationState";

export class RealityWorldAdaptationRuntimeBinding {
  private runtime = new RealityWorldAdaptationRuntime();

  bind(): RealityWorldAdaptationState {
    const world = this.runtime.create();

    return {
      worldId: world.worldId,

      adaptationLevel: world.intelligenceLevel,

      environmentResponse: world.environmentalResponse,

      autonomous: world.autonomous,

      runtimeActive: true,
    };
  }
}
