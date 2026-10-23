interface MysticOSWorldEvolutionDecision {
  worldId: string;
  action: string;
  confidence: number;
}

export class MysticOSWorldEvolutionProjection {
  project(decision: MysticOSWorldEvolutionDecision) {
    return {
      worldId: decision.worldId,
      environmentAction: decision.action,
      evolutionLevel: decision.confidence
    };
  }
}