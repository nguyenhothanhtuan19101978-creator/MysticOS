import type { TempleInteractionStateSnapshot } from "./TempleInteractionStateSyncContract";

class TempleInteractionStateSynchronization {
  private state: TempleInteractionStateSnapshot = {
    surfaceId: "",

    state: "IDLE",

    updatedAt: Date.now(),
  };

  update(
    surfaceId: string,

    state: TempleInteractionStateSnapshot["state"],
  ) {
    this.state = {
      surfaceId,

      state,

      updatedAt: Date.now(),
    };

    return this.state;
  }

  snapshot() {
    return this.state;
  }

  reset() {
    this.state = {
      surfaceId: "",

      state: "IDLE",

      updatedAt: Date.now(),
    };
  }
}

export const templeInteractionStateSynchronization =
  new TempleInteractionStateSynchronization();
