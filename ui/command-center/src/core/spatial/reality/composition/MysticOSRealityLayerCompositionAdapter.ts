export interface MysticOSRealityLayerContract {
  id: string;
}

export class MysticOSRealityLayerCompositionAdapter {
  compose(layers: MysticOSRealityLayerContract[]): {
    id: string;
    layers: string[];
    state: string;
    active: boolean;
  } {
    return {
      id: "mysticos-reality-instance",
      layers: layers.map((layer) => layer.id),
      state: "composed",
      active: true,
    };
  }
}
