import type { MysticOSSpatialSurfaceContract } from "./MysticOSSpatialSurfaceContract";

export class MysticOSFaceSpatialSurfaceAdapter {
  attach(
    face: { id: string },
    surface: MysticOSSpatialSurfaceContract
  ) {
    return {
      face: face.id,
      surface: surface.surfaceId,
      connected: true
    };
  }
}
