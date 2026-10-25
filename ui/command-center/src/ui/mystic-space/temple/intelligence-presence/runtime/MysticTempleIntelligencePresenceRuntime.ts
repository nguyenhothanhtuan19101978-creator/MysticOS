import type { MysticTempleIntelligencePresenceState } from "../contracts/MysticTempleIntelligencePresenceState";

export class MysticTempleIntelligencePresenceRuntime {
  bind(
    intelligence: number,

    awareness: number,

    connection: number,
  ): MysticTempleIntelligencePresenceState {
    const presence = (intelligence + awareness + connection) / 3;

    let state = "SLEEPING";

    if (presence >= 0.8) {
      state = "INTELLIGENT_PRESENCE";
    } else if (presence >= 0.5) {
      state = "AWAKENING_PRESENCE";
    }

    return {
      presenceId: "mystic-temple-intelligence-presence",

      templeSource: "mystic-temple-living-atmosphere",

      intelligenceLevel: intelligence,

      awarenessLevel: presence,

      presenceState: state,
    };
  }
}
