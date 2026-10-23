interface MysticOSTempleSurface {
  surfaceId: string;
}

interface MysticOSTempleIdentity {
  templeId: string;
}

export class MysticOSTempleSpatialSurfaceBridge {
  connect(surface: MysticOSTempleSurface, temple: MysticOSTempleIdentity) {
    return {
      surface: surface.surfaceId,
      temple: temple.templeId,
      state: "temple-surface-connected"
    };
  }
}