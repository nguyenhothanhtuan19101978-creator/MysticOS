export class SpatialSceneComposer {
  composeLayers() {
    return {
      canvas: true,

      entities: true,

      presence: true,

      environment: true,

      camera: true,

      interaction: true,
    };
  }
}
