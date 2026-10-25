import type { SpatialEntityDescriptor } from "../contracts/SpatialEntityDescriptor";

export class SpatialEntityRenderingRuntime {
  render(entity: SpatialEntityDescriptor) {
    return {
      entityId: entity.id,

      entityType: entity.type,

      position: {
        x: 0,

        y: 0,

        z: 0,
      },

      visible: true,

      timestamp: Date.now(),
    };
  }
}
