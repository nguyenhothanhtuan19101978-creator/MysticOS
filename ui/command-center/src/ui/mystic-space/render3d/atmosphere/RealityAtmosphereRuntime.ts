import type { RealityAtmosphereState } from "../contracts/RealityAtmosphereState";

export class RealityAtmosphereRuntime {
  private state: RealityAtmosphereState = {
    mood: "awaken",

    intensity: 0.8,

    energy: 0.7,
  };

  getState() {
    return this.state;
  }

  setMood(mood: RealityAtmosphereState["mood"]) {
    this.state.mood = mood;
  }
}
