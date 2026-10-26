type FaceSceneBindingIdentity = {
  id: string;
};

type SceneBindingIdentity = {
  sceneId: string;
};

export class MysticOSFaceSceneBindingAdapter {
  connect(
    face: FaceSceneBindingIdentity,
    scene: SceneBindingIdentity
  ) {
    return {
      face: face.id,
      scene: scene.sceneId,
      connected: true
    };
  }
}
