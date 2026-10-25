import type { TempleInteractionSnapshot } from "./TempleInteractionPersistenceContract";

class TempleInteractionPersistenceLayer {
  private snapshot?: TempleInteractionSnapshot;

  save(snapshot: TempleInteractionSnapshot) {
    this.snapshot = {
      ...snapshot,

      updatedAt: Date.now(),
    };

    return this.snapshot;
  }

  restore() {
    return this.snapshot;
  }

  clear() {
    this.snapshot = undefined;
  }
}

export const templeInteractionPersistenceLayer =
  new TempleInteractionPersistenceLayer();
