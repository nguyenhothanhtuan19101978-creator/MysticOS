interface RealityBehaviorDecision {
  effect: unknown;
}

export class MysticOSRealityEmergentBehaviorProjection {
  project(decisions: RealityBehaviorDecision[]) {
    return {
      behaviors: decisions.map((item) => item.effect),
      state: "emergent",
    };
  }
}