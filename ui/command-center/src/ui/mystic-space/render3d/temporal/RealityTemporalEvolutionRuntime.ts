import type { RealityTemporalState } from "../contracts/RealityTemporalState";

export class RealityTemporalEvolutionRuntime {
  private state: RealityTemporalState = {
    phase: "present",

    progress: 0.5,

    evolution: 0.7,
  };

  setPhase(phase: RealityTemporalState["phase"]) {
    this.state.phase = phase;
  }

  advance(value: number) {
    this.state.progress = value;
  }

  getState() {
    return this.state;
  }
}
