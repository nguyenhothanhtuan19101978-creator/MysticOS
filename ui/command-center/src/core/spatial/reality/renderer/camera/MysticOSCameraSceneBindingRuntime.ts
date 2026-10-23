interface CameraBindingSource {
  cameraId: string;
}

interface SceneBindingSource {
  sceneId: string;
}

export class MysticOSCameraSceneBindingRuntime {
  bind(camera: CameraBindingSource, scene: SceneBindingSource) {
    return {
      camera: camera.cameraId,
      scene: scene.sceneId,
      connected: true,
    };
  }
}