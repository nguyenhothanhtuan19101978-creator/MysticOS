import type {
  MysticOSRealityArbitrationDecisionContract
} from "./MysticOSRealityArbitrationDecisionContract";

export class MysticOSRealityDecisionProjection {
  project(decision: MysticOSRealityArbitrationDecisionContract) {
    return {
      layer: decision.winner,
      mutation: decision.action,
      approved: decision.state === "approved"
    };
  }
}
