interface RealityLayer {
  id: string;
}

export class MysticOSRealityLayerCompositionAdapter {
  compose(layers: RealityLayer[]) {
    return {
      id: "mysticos-reality-instance",
      layers: layers.map((layer) => layer.id),
      state: "composed",
      active: true,
    };
  }
}