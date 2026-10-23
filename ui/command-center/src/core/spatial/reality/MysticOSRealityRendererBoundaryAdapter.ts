export interface MysticOSRealityComposition {
  layers: string[];
}

export class MysticOSRealityRendererBoundaryAdapter {
  project(composition: MysticOSRealityComposition) {
    return {
      renderer: "unified-reality-renderer",
      layers: composition.layers,
      ready: true
    };
  }
}