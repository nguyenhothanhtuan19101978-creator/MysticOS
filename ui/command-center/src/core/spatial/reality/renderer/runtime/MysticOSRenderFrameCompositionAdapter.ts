export class MysticOSRenderFrameCompositionAdapter {
  compose(
    scene: unknown,
    camera: unknown,
    lighting: unknown,
    material: unknown
  ) {
    return {
      scene,
      camera,
      lighting,
      material,
      state: "frame-composed"
    };
  }
}
