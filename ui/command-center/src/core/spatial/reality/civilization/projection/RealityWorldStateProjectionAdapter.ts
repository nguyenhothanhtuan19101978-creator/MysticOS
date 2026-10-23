interface WorldStateMember {
  entityId: string;
  civilizationId: string;
  role: string;
  active: boolean;
}

export class RealityWorldStateProjectionAdapter {
  static project(member: WorldStateMember) {
    return {
      entityId: member.entityId,
      civilizationId: member.civilizationId,
      role: member.role,
      active: member.active,
      timestamp: Date.now(),
    };
  }
}