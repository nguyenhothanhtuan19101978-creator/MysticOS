import type { Scene } from "./Scene";

export class SceneRegistry {
  private scenes = new Map<string, Scene>();

  register(scene: Scene) {
    this.scenes.set(scene.id, scene);
  }

  get(id: string) {
    return this.scenes.get(id);
  }

  getAll() {
    return [...this.scenes.values()];
  }
}