export interface MysticOSRealityIntelligenceProjectionInput {
  state: string;
  awareness?: number;
}

export class MysticOSRealityIntelligenceProjectionAdapter {
  project(intelligence: MysticOSRealityIntelligenceProjectionInput): {
    state: string;
    awareness: number;
  } {
    return {
      state: intelligence.state,
      awareness: intelligence.awareness ?? 0,
    };
  }
}
