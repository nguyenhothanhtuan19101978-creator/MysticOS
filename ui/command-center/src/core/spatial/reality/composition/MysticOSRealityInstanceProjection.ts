import type { MysticOSRealityInstanceContract } from "./MysticOSRealityInstanceContract";

export class MysticOSRealityInstanceProjection {
  project(instance: MysticOSRealityInstanceContract): {
    realityId: string;
    layerCount: number;
    state: string;
    ready: boolean;
  } {
    return {
      realityId: instance.id,
      layerCount: instance.layers.length,
      state: instance.state,
      ready: instance.active,
    };
  }
}
