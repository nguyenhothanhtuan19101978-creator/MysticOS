import type { RealityAutonomousDecision } from "../RealityAutonomousDecision";

export class RealityAutonomousRuntimeAdapter {
  executeProposal(decision: RealityAutonomousDecision) {
    return {
      entityId: decision.entityId,
      status: "proposal-created",
      timestamp: Date.now()
    };
  }
}
