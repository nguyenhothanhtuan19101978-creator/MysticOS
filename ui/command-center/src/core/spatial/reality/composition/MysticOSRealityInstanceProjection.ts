interface RealityInstance {
  id: string;
  layers: unknown[];
  state: string;
  active: boolean;
}

export class MysticOSRealityInstanceProjection {
  project(instance: RealityInstance) {
    return {
      realityId: instance.id,
      layerCount: instance.layers.length,
      state: instance.state,
      ready: instance.active,
    };
  }
}