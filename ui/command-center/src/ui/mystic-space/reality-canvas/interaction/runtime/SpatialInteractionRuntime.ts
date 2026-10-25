import type { SpatialInteractionEvent } from "../contracts/SpatialInteractionEvent";

export class SpatialInteractionRuntime {
  process(event: SpatialInteractionEvent) {
    return {
      targetId: event.entityId,

      action: "focus",

      position: {
        x: 0,

        y: 0,
      },

      active: true,

      timestamp: Date.now(),
    };
  }
}
