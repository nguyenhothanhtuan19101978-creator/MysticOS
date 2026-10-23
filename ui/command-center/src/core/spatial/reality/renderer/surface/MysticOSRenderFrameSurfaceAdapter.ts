interface MysticOSRenderFrame {
  frameId: string;
}

export class MysticOSRenderFrameSurfaceAdapter {
  adapt(frame: MysticOSRenderFrame) {
    return {
      frameId: frame.frameId,
      surface: "mysticos-spatial-surface",
      ready: true
    };
  }
}