export interface MysticOSPresenceLightingState {
  level?: number;
}

export class MysticOSPresenceLightingAdapter {
  adapt(presence: MysticOSPresenceLightingState) {
    return {
      intensity: presence.level ?? 0.5,
      mode: "presence-driven"
    };
  }
}