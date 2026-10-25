import type { RealityWorldSyncState } from "../contracts/RealityWorldSyncState";

export class RealityWorldSyncRuntime {
  private state: RealityWorldSyncState = {
    worldId: "mysticos-world",

    active: true,

    lastUpdate: Date.now(),
  };

  getState() {
    return this.state;
  }

  sync() {
    this.state.lastUpdate = Date.now();
  }
}
