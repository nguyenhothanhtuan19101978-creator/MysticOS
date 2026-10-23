interface MysticOSWorldSyncSource {
  id: string;
}

export class MysticOSWorldToSpatialSyncAdapter {
  project(world: MysticOSWorldSyncSource) {
    return {
      worldId: world.id,
      spatialState: "updated",
    };
  }
}