import type { RealityEnvironmentMutationState } from "./RealityEnvironmentMutationContract";

export class RealityEnvironmentMutationRuntime {
  mutate(): RealityEnvironmentMutationState {
    return {
      mutationId: "environment-mutation-runtime",

      mutationType: "adaptive-growth",

      intensity: 0.5,

      active: true,
    };
  }
}
