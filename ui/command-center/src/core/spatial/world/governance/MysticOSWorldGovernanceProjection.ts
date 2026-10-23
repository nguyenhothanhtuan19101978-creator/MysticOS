interface MysticOSWorldGovernanceResult {
  worldId: string;
  approved: boolean;
}

export class MysticOSWorldGovernanceProjection {
  project(result: MysticOSWorldGovernanceResult) {
    return {
      worldId: result.worldId,
      state: result.approved ? "governed" : "blocked"
    };
  }
}