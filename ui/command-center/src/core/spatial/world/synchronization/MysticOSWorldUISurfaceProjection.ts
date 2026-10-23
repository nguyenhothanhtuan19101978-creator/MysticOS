interface MysticOSWorldRuntimeSyncState {
  worldId: string;
  synced: boolean;
}

export class MysticOSWorldUISurfaceProjection {
  project(runtime: MysticOSWorldRuntimeSyncState) {
    return {
      worldId: runtime.worldId,
      status: runtime.synced ? "visible" : "pending",
      surface: "mystic-world",
    };
  }
}