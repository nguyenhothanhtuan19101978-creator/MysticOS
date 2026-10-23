export interface MysticOSRenderFrame {
  frameId: string;
  [key: string]: unknown;
}

export interface MysticOSRenderEngineAdapterBoundary {
  createSurface(): unknown;
  render(frame: MysticOSRenderFrame): unknown;
  dispose(): void;
}