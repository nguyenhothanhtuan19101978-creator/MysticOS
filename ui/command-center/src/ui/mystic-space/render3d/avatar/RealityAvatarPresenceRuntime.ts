import type { RealityAvatarPresenceState } from "../contracts/RealityAvatarPresenceState";

export class RealityAvatarPresenceRuntime {
  private state: RealityAvatarPresenceState = {
    id: "mysticos-presence",

    presence: "awakened",

    energy: 0.8,

    aura: 0.7,
  };

  getState() {
    return this.state;
  }

  update(state: Partial<RealityAvatarPresenceState>) {
    this.state = {
      ...this.state,

      ...state,
    };
  }
}
