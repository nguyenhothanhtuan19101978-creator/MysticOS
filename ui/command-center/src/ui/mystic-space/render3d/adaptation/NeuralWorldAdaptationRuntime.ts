import type { NeuralWorldAdaptationState } from "../contracts/NeuralWorldAdaptationState";

export class NeuralWorldAdaptationRuntime {
  private state: NeuralWorldAdaptationState = {
    intelligence: 0.8,

    adaptation: 0.7,

    evolution: 0.6,
  };

  adapt(signal: number) {
    this.state.intelligence = signal;

    this.state.adaptation = Math.min(
      1,

      this.state.adaptation + signal * 0.01,
    );

    this.state.evolution = this.state.adaptation * 0.9;
  }

  getState() {
    return this.state;
  }
}
