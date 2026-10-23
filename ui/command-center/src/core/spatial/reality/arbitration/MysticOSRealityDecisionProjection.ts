interface RealityDecision {
  winner: string;
  action: string;
  state: string;
}

export class MysticOSRealityDecisionProjection {
  project(decision: RealityDecision) {
    return {
      layer: decision.winner,
      mutation: decision.action,
      approved: decision.state === "approved",
    };
  }
}