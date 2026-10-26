import type { RealityCivilizationMembershipState } from "../RealityCivilizationMembershipState";

export class RealityWorldStateProjectionAdapter {
  static project(member: RealityCivilizationMembershipState) {
    return {
      entityId: member.entityId,
      civilizationId: member.civilizationId,
      role: member.role,
      active: member.active,
      timestamp: Date.now()
    };
  }
}
