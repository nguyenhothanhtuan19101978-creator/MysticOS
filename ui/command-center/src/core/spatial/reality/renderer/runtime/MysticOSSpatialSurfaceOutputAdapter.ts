interface MysticOSSpatialRenderFrame {
  [key: string]: unknown;
}

export class MysticOSSpatialSurfaceOutputAdapter {
  output(frame: MysticOSSpatialRenderFrame) {
    return {
      frame,
      surface: "spatial-render-surface",
      ready: true
    };
  }
}