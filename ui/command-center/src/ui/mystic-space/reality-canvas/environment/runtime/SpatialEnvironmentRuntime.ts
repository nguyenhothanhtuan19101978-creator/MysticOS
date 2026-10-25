import type { SpatialAtmosphereDescriptor } from "../contracts/SpatialAtmosphereDescriptor";

export class SpatialEnvironmentRuntime {
  generate(environment: SpatialAtmosphereDescriptor) {
    return {
      worldId: environment.worldId,

      atmosphere:
        environment.energy > 0.7
          ? "evolving"
          : environment.energy > 0.4
            ? "active"
            : "calm",

      lightIntensity: environment.energy,

      motionLevel: environment.energy * 0.8,

      timestamp: Date.now(),
    };
  }
}
