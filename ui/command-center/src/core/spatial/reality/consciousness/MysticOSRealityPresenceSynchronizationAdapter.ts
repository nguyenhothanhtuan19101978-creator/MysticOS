interface RealityPresence {
  intensity?: number;
}

export class MysticOSRealityPresenceSynchronizationAdapter {
  project(presence: RealityPresence) {
    return {
      presenceLevel: presence.intensity ?? 0,
      state: "presence-synchronized",
    };
  }
}