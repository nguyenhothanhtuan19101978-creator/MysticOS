interface MysticOSSpatialFace {
  id: string;
}

interface MysticOSSpatialSurface {
  surfaceId: string;
}

export class MysticOSFaceSpatialSurfaceAdapter {
  attach(face: MysticOSSpatialFace, surface: MysticOSSpatialSurface) {
    return {
      face: face.id,
      surface: surface.surfaceId,
      connected: true
    };
  }
}