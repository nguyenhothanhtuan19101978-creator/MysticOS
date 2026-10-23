export interface MysticOSPhysicalScene {
  sceneId: string;
}

export interface MysticOSPhysicalRendererBoundary {
  initialize(): void;
  render(scene: MysticOSPhysicalScene): unknown;
  dispose(): void;
}