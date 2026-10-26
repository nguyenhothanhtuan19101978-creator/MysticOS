type TempleSurfaceIdentity = {
  templeId: string;
};

type RealitySurfaceIdentity = {
  realityId: string;
};

export class MysticOSTempleRealitySurfaceBridge {
  attach(
    temple: TempleSurfaceIdentity,
    reality: RealitySurfaceIdentity
  ) {
    return {
      temple: temple.templeId,
      reality: reality.realityId,
      state: "surface-attached"
    };
  }
}
