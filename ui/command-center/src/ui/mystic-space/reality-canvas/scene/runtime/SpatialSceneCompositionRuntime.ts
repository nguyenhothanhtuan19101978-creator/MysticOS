import type { SpatialSceneDescriptor } from "../contracts/SpatialSceneDescriptor";

export class SpatialSceneCompositionRuntime {
  compose(scene: SpatialSceneDescriptor) {
    return {
      sceneId: scene.sceneId,

      entities: scene.entities.length,

      presenceLayers: scene.entities.length,

      environmentReady: true,

      cameraReady: true,

      interactionReady: true,

      timestamp: Date.now(),
    };
  }
}
