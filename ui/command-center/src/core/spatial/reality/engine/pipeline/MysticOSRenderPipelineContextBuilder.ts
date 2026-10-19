export class MysticOSRenderPipelineContextBuilder {
  build(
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
      state: "render-context-ready"
    };
  }
}
