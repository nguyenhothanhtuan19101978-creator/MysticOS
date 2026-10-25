import type { TempleInteractionContext } from "./TempleContextAwarenessContract";

class TempleContextAwarenessLayer {
  private current?: TempleInteractionContext;

  observe(
    surfaceId: string,

    zone: TempleInteractionContext["zone"],

    activity: TempleInteractionContext["activity"],
  ) {
    this.current = {
      surfaceId,

      zone,

      activity,

      timestamp: Date.now(),
    };

    return this.current;
  }

  getCurrent() {
    return this.current;
  }

  reset() {
    this.current = undefined;
  }
}

export const templeContextAwarenessLayer = new TempleContextAwarenessLayer();
