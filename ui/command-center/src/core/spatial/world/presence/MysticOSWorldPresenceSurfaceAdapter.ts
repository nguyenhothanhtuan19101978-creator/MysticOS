interface MysticOSWorldPresenceState {
  state: string;
  energy: number;
  visible: boolean;
}

export class MysticOSWorldPresenceSurfaceAdapter {
  project(presence: MysticOSWorldPresenceState) {
    return {
      surface: "mystic-temple",
      presence: presence.state,
      intensity: presence.energy,
      active: presence.visible,
    };
  }
}