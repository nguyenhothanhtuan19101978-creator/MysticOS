interface RealityIntelligenceState {
  state: string;
  awareness?: number;
}

export class MysticOSRealityIntelligenceProjectionAdapter {
  project(intelligence: RealityIntelligenceState) {
    return {
      state: intelligence.state,
      awareness: intelligence.awareness ?? 0,
    };
  }
}