interface AutonomousDecision {
  requiresGovernance: boolean;
  [key: string]: unknown;
}

export class RealityAutonomousDecisionGate {
  static evaluate(decision: AutonomousDecision) {
    return {
      allowed: !decision.requiresGovernance,
      decision,
    };
  }
}