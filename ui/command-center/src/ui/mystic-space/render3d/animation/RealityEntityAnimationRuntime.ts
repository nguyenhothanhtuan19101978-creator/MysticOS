import type { RealityEntityAnimationState } from "../contracts/RealityEntityAnimationState";

export class RealityEntityAnimationRuntime {
  private animations: RealityEntityAnimationState[] = [];

  register(animation: RealityEntityAnimationState) {
    this.animations.push(animation);
  }

  getAnimations() {
    return this.animations;
  }
}
