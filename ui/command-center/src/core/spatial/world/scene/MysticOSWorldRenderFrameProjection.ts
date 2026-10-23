interface MysticOSWorldScene {
  id: string | number;
  children: unknown[];
}

export class MysticOSWorldRenderFrameProjection {
  project(scene: MysticOSWorldScene) {
    return {
      sceneId: scene.id,
      objects: scene.children,
      state: "render-ready",
    };
  }
}