interface MysticOSTempleRealityIdentity {
  templeId: string;
}

interface MysticOSRealityIdentity {
  realityId: string;
}

export class MysticOSTempleRealitySurfaceBridge {
  attach(temple: MysticOSTempleRealityIdentity, reality: MysticOSRealityIdentity) {
    return {
      temple: temple.templeId,
      reality: reality.realityId,
      state: "surface-attached"
    };
  }
}