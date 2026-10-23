interface MysticOSWorldMemory {
  count: number;
}

interface MysticOSWorldIntelligence {
  worldId: string;
  awareness?: number;
}

export class MysticOSWorldAdaptationDecisionAdapter {
  decide(memory: MysticOSWorldMemory, intelligence: MysticOSWorldIntelligence) {
    return {
      worldId: intelligence.worldId,
      action: memory.count > 0
        ? "evolve-environment"
        : "maintain-state",
      confidence: intelligence.awareness ?? 0
    };
  }
}