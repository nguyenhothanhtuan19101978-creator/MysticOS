import type { SpatialPresenceDescriptor } from "../contracts/SpatialPresenceDescriptor";

export class SpatialPresenceProjectionRuntime {
  project(presence: SpatialPresenceDescriptor) {
    return {
      entityId: presence.entityId,

      identity: presence.identity,

      auraLevel: presence.energy,

      activity: presence.activity,

      visible: true,

      timestamp: Date.now(),
    };
  }
}
