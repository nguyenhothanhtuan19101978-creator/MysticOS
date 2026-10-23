interface MysticOSFaceBinding {
  id: string;
}

interface MysticOSSceneBinding {
  sceneId: string;
}

export class MysticOSFaceSceneBindingAdapter {
  connect(face: MysticOSFaceBinding, scene: MysticOSSceneBinding) {
    return {
      face: face.id,
      scene: scene.sceneId,
      connected: true
    };
  }
}