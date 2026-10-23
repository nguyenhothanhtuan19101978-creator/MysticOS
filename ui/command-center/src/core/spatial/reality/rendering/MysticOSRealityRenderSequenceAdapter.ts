interface MysticOSRealityRenderLayer {
  layerId: string;
  order: number;
}

export class MysticOSRealityRenderSequenceAdapter {
  create(layers: MysticOSRealityRenderLayer[]) {
    return {
      sequence: layers.map(layer => ({
        layer: layer.layerId,
        order: layer.order
      })),
      state: "render-sequence-ready"
    };
  }
}