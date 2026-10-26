import type { RealityAutonomousDecision } from "../RealityAutonomousDecision";

export class RealityAutonomousDecisionGate {
  static evaluate(decision: RealityAutonomousDecision) {
    return {
      allowed: decision.requiresGovernance ? false : true,
      decision
    };
  }
}
