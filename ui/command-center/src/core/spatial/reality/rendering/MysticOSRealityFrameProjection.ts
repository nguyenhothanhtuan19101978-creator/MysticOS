interface MysticOSRealityRenderSequenceItem {
  layer: string;
}

interface MysticOSRealityRenderSequence {
  sequence: MysticOSRealityRenderSequenceItem[];
}

export class MysticOSRealityFrameProjection {
  project(sequence: MysticOSRealityRenderSequence) {
    return {
      frameId: "reality-frame",
      layers: sequence.sequence.map(item => item.layer),
      ready: true
    };
  }
}