import type { MysticTempleMemoryInteractionState } from "../contracts/MysticTempleMemoryInteractionState";

export class MysticTempleMemoryInteractionRuntime {
  synchronize(
    memoryActivity: number,

    memoryConfidence: number,

    presence: number,
  ): MysticTempleMemoryInteractionState {
    const resonance = (memoryActivity + memoryConfidence + presence) / 3;

    let state = "MEMORY_SILENT";

    if (resonance >= 0.85) {
      state = "LIVING_MEMORY_CONNECTED";
    } else if (resonance >= 0.5) {
      state = "MEMORY_AWAKENING";
    }

    return {
      memoryInteractionId: "mystic-temple-living-memory-interaction",

      memorySource: "mysticos-unified-memory-domain",

      memoryActivity,

      memoryResonance: resonance,

      memoryState: state,
    };
  }
}
