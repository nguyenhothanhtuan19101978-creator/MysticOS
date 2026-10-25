import type { TempleIntentMemoryRecord } from "./TempleInteractionIntentMemoryContract";

class TempleInteractionIntentMemoryIntelligence {
  private memory: TempleIntentMemoryRecord[] = [];

  analyze(
    surfaceId: string,

    command: string,
  ) {
    const intent =
      command === "OPEN"
        ? "ACTIVATING"
        : command === "FOCUS"
          ? "FOCUSING"
          : command === "SELECT"
            ? "EXPLORING"
            : "IDLE";

    const record: TempleIntentMemoryRecord = {
      surfaceId,

      intent,

      command,

      timestamp: Date.now(),
    };

    this.memory.push(record);

    return record;
  }

  latest() {
    return this.memory[this.memory.length - 1];
  }

  history() {
    return [...this.memory];
  }
}

export const templeInteractionIntentMemoryIntelligence =
  new TempleInteractionIntentMemoryIntelligence();
