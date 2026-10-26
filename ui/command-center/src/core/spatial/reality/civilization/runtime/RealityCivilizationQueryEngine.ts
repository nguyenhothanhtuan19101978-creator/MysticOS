import type { RealityCivilizationMembershipState } from "../RealityCivilizationMembershipState";

export class RealityCivilizationQueryEngine {
  static byCivilization(
    members: RealityCivilizationMembershipState[],
    civilizationId: string
  ) {
    return members.filter((member) => member.civilizationId === civilizationId);
  }
}
