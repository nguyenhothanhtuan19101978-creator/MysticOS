import type { PresenceAnimationProfile } from "./PresenceAnimationProfile";

export interface MysticOSMotionFrame {
  rotation: number;

  scale: number;

  auraExpansion: number;
}

export class MysticOSLivingCoreMotionAdapter {
  private frame: MysticOSMotionFrame = {
    rotation: 0,

    scale: 1,

    auraExpansion: 0,
  };

  private profile: PresenceAnimationProfile = {
    pulseSpeed: 0,

    rotationSpeed: 0,

    expansionRate: 0,

    movementIntensity: 0,
  };

  bind(profile: PresenceAnimationProfile) {
    this.profile = profile;
  }

  update(deltaTime: number) {
    this.frame.rotation += this.profile.rotationSpeed * deltaTime;

    this.frame.scale = 1 + this.profile.expansionRate * 0.05;

    this.frame.auraExpansion = this.profile.movementIntensity;
  }

  getFrame() {
    return this.frame;
  }

  reset() {
    this.frame = {
      rotation: 0,

      scale: 1,

      auraExpansion: 0,
    };
  }
}
