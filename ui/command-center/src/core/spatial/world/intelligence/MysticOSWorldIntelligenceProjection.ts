interface MysticOSWorldIntelligenceState {
  worldId: string;
  intelligenceMode: string;
  awareness: number;
  adaptive: boolean;
}

export class MysticOSWorldIntelligenceProjection {
  project(state: MysticOSWorldIntelligenceState) {
    return {
      worldId: state.worldId,
      environmentMode: state.intelligenceMode,
      adaptationLevel: state.awareness,
      adaptive: state.adaptive
    };
  }
}