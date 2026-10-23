export class MysticOSLightingProjection {
  project(lights: unknown[]) {
    return {
      lights,
      state: "dynamic-atmosphere-ready"
    };
  }
}