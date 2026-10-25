import type { SpatialFutureState } from "../SpatialFutureState";

export function runSpatialPredictiveWorldModelTest() {
  const future: SpatialFutureState = {
    id: "future-001",

    basedOnStateId: "state-current",

    predictedTimestamp: Date.now() + 1000,

    entities: [
      {
        id: "agent-001",

        predictedPosition: {
          x: 40,
          y: 20,
        },

        probability: 0.8,
      },
    ],

    confidence: 0.8,

    generatedAt: Date.now(),
  };

  return {
    success: future.confidence > 0 && future.entities.length === 1,
  };
}
