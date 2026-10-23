interface MysticOSWorldAdaptation {
  worldId: string;
  environmentAction: string;
}

export class MysticOSWorldAdaptationGovernanceAdapter {
  validate(adaptation: MysticOSWorldAdaptation) {
    return {
      worldId: adaptation.worldId,
      mutation: adaptation.environmentAction,
      approved: adaptation.environmentAction !== "destroy-world-state"
    };
  }
}