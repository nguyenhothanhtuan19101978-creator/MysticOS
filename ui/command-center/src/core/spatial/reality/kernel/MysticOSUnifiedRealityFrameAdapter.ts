interface RealityProjection {
  id: string;
  ready: boolean;
}

export class MysticOSUnifiedRealityFrameAdapter {
  create(projection: RealityProjection) {
    return {
      frame: "unified-reality-frame",
      realityId: projection.id,
      renderable: projection.ready,
    };
  }
}