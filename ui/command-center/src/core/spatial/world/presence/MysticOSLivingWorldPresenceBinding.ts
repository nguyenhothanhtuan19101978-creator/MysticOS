interface MysticOSLivingWorldPresence {
  worldId: string;
}

export class MysticOSLivingWorldPresenceBinding {
  bind(presence: MysticOSLivingWorldPresence) {
    return {
      type: "living-world-presence",
      worldId: presence.worldId,
      connected: true,
    };
  }
}