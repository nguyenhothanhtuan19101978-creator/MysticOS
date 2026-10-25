import type { MysticOSPresenceState } from "./MysticOSPresenceState";

import type { PresenceVisualProfile } from "./PresenceVisualProfile";

export class MysticOSPresenceController {
  private state: MysticOSPresenceState = "dormant";

  setState(state: MysticOSPresenceState) {
    this.state = state;
  }

  getState() {
    return this.state;
  }

  getVisualProfile(): PresenceVisualProfile {
    switch (this.state) {
      case "awakening":
        return {
          auraIntensity: 0.5,
          lightIntensity: 0.5,
          motionLevel: 0.3,
          particleDensity: 0.2,
        };

      case "creating":
        return {
          auraIntensity: 1,
          lightIntensity: 1,
          motionLevel: 1,
          particleDensity: 1,
        };

      case "learning":
        return {
          auraIntensity: 0.7,
          lightIntensity: 0.8,
          motionLevel: 0.6,
          particleDensity: 0.5,
        };

      case "governing":
        return {
          auraIntensity: 0.6,
          lightIntensity: 0.7,
          motionLevel: 0.2,
          particleDensity: 0.1,
        };

      case "idle":
        return {
          auraIntensity: 0.4,
          lightIntensity: 0.5,
          motionLevel: 0.2,
          particleDensity: 0.1,
        };

      default:
        return {
          auraIntensity: 0,
          lightIntensity: 0,
          motionLevel: 0,
          particleDensity: 0,
        };
    }
  }
}
