import type { RealityCivilizationMembershipState } from "../RealityCivilizationMembershipState";

export class RealityCivilizationGovernanceAdapter {
  static evaluate(member: RealityCivilizationMembershipState) {
    return {
      entityId: member.entityId,
      decision: member.active ? "allowed" : "blocked",
      reason: member.active ? "valid membership" : "inactive membership",
      timestamp: Date.now()
    };
  }
}
