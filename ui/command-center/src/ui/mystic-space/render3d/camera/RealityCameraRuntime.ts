import type { RealityCameraState } from "../contracts/RealityCameraState";

export class RealityCameraRuntime {
  private state: RealityCameraState = {
    mode: "temple",

    position: [
      0,

      4,

      8,
    ],

    target: [
      0,

      0,

      0,
    ],
  };

  getState() {
    return this.state;
  }

  setMode(mode: RealityCameraState["mode"]) {
    this.state.mode = mode;
  }
}
