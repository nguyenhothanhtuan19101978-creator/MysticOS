interface RealityPresenceSync {
  realityId: string;
  presenceLevel: number;
  synchronized: boolean;
}

export class MysticOSLivingRealityProjection {
  project(sync: RealityPresenceSync) {
    return {
      realityId: sync.realityId,
      presence: sync.presenceLevel,
      state: sync.synchronized ? "living" : "static",
    };
  }
}