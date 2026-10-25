import type { MysticOSCameraMode } from "./MysticOSCameraMode";

import type { MysticOSCameraState } from "./MysticOSCameraContract";

import type { CameraFocusTarget } from "./MysticOSCameraFocus";

export class MysticOSCameraController {
  private state: MysticOSCameraState = {
    position: {
      x: 0,
      y: 5,
      z: 10,
    },

    target: {
      x: 0,
      y: 0,
      z: 0,
    },

    zoom: 1,

    mode: "presence",
  };

  private focusTargets: CameraFocusTarget[] = [];

  setMode(mode: MysticOSCameraMode) {
    this.state.mode = mode;
  }

  focus(target: CameraFocusTarget) {
    this.focusTargets.push(target);
  }

  getState() {
    return this.state;
  }

  getFocusTarget() {
    return this.focusTargets.sort((a, b) => b.priority - a.priority)[0];
  }
}
