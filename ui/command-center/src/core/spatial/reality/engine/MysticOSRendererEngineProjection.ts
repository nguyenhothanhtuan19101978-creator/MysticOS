export interface MysticOSRendererEngineState {
  engineId: string;
  version: string | number;
  active: boolean;
}

export class MysticOSRendererEngineProjection {
  project(engine: MysticOSRendererEngineState) {
    return {
      engine: engine.engineId,
      version: engine.version,
      state: engine.active ? "engine-online" : "engine-offline"
    };
  }
}