import type { TempleInteractionContext } from "./TempleInteractionContextContinuityContract";

class TempleInteractionContextContinuityLayer {
  private contexts: Map<string, TempleInteractionContext> = new Map();

  save(context: TempleInteractionContext) {
    this.contexts.set(
      context.surfaceId,

      context,
    );

    return context;
  }

  restore(surfaceId: string) {
    const current = this.contexts.get(surfaceId);

    if (!current) {
      return undefined;
    }

    const restored = {
      ...current,

      state: "RESTORED" as const,

      timestamp: Date.now(),
    };

    this.contexts.set(
      surfaceId,

      restored,
    );

    return restored;
  }

  clear() {
    this.contexts.clear();
  }
}

export const templeInteractionContextContinuityLayer =
  new TempleInteractionContextContinuityLayer();
