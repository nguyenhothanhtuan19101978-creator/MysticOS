export interface MysticOSPhysicalScene {
  sceneId: string;
  [key: string]: unknown;
}

export class MysticOSPhysicalSceneRuntime {
  private scenes = new Map<string, MysticOSPhysicalScene>();

  register(scene: MysticOSPhysicalScene): void {
    this.scenes.set(scene.sceneId, scene);
  }

  resolve(id: string): MysticOSPhysicalScene | undefined {
    return this.scenes.get(id);
  }
}