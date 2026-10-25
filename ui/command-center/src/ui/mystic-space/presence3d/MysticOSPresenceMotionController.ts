import type { MysticOSPresenceMotionState } from "./MysticOSPresenceMotionState";

import type { PresenceAnimationProfile } from "./PresenceAnimationProfile";

export class MysticOSPresenceMotionController {
  private motionState: MysticOSPresenceMotionState = "static";

  setMotionState(state: MysticOSPresenceMotionState) {
    this.motionState = state;
  }

  getMotionState() {
    return this.motionState;
  }

  getAnimationProfile(): PresenceAnimationProfile {
    switch (this.motionState) {
      case "pulse":
        return {
          pulseSpeed: 0.5,

          rotationSpeed: 0.1,

          expansionRate: 0.2,

          movementIntensity: 0.3,
        };

      case "expand":
        return {
          pulseSpeed: 0.8,

          rotationSpeed: 0.2,

          expansionRate: 1,

          movementIntensity: 0.8,
        };

      case "flow":
        return {
          pulseSpeed: 0.6,

          rotationSpeed: 0.4,

          expansionRate: 0.5,

          movementIntensity: 0.6,
        };

      case "stabilize":
        return {
          pulseSpeed: 0.2,

          rotationSpeed: 0,

          expansionRate: 0.1,

          movementIntensity: 0.1,
        };

      default:
        return {
          pulseSpeed: 0,

          rotationSpeed: 0,

          expansionRate: 0,

          movementIntensity: 0,
        };
    }
  }
}
