import type { RealityCanvasState } from "../contracts/RealityCanvasState";

export class RealityCanvasRuntime {
  create(worldId: string): RealityCanvasState {
    return {
      worldId,

      active: true,

      nodes: 0,

      timestamp: Date.now(),
    };
  }
}
