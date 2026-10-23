export interface MysticOSRealityCompositionLayer {
  id: string;
  [key: string]: unknown;
}

export class MysticOSRealityCompositionEngine {
  compose(layers: MysticOSRealityCompositionLayer[]) {
    return {
      realityId: "mysticos-reality",
      layers: layers.map(layer => layer.id),
      state: "composed"
    };
  }
}