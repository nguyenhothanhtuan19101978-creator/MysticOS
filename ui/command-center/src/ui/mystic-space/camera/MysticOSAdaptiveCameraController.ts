import type { CameraExperienceContext } from "./MysticOSCameraExperienceContext";

import type { CameraPerspectiveProfile } from "./MysticOSCameraPerspectiveProfile";

import type { CameraExperienceMode } from "./MysticOSCameraExperienceMode";

export class MysticOSAdaptiveCameraController {
  private mode: CameraExperienceMode = "presence";

  setMode(mode: CameraExperienceMode) {
    this.mode = mode;
  }

  calculatePerspective(
    context: CameraExperienceContext,
  ): CameraPerspectiveProfile {
    switch (context.focusType) {
      case "core":
        return {
          distance: 5,

          height: 2,

          angle: 0,

          smoothness: 0.9,
        };

      case "temple":
        return {
          distance: 15,

          height: 8,

          angle: 45,

          smoothness: 0.7,
        };

      case "entity":
        return {
          distance: 3,

          height: 1.8,

          angle: 0,

          smoothness: 0.8,
        };

      default:
        return {
          distance: 20,

          height: 10,

          angle: 45,

          smoothness: 0.5,
        };
    }
  }

  getMode() {
    return this.mode;
  }
}
