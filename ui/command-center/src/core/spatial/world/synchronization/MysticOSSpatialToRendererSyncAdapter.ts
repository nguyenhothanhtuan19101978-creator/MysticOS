interface MysticOSSpatialSyncSource {
  worldId: string;
}

export class MysticOSSpatialToRendererSyncAdapter {
  project(spatial: MysticOSSpatialSyncSource) {
    return {
      worldId: spatial.worldId,
      rendererState: "render-ready",
    };
  }
}