import type {
  TempleFutureState
} from "./TempleFutureState";

import {
  TemplePredictionEngine
} from "./TemplePredictionEngine";

import {
  TempleFutureSimulationEngine
} from "./TempleFutureSimulationEngine";

export class TemplePredictiveIntelligenceController {
  private predictor: TemplePredictionEngine;
  private simulator: TempleFutureSimulationEngine;

  constructor() {
    this.predictor = new TemplePredictionEngine();
    this.simulator = new TempleFutureSimulationEngine();
  }

  analyze(
    state: TempleFutureState,
    future: TempleFutureState[]
  ) {
    return {
      prediction: this.predictor.predict(state),
      simulation: this.simulator.simulate(future)
    };
  }
}
