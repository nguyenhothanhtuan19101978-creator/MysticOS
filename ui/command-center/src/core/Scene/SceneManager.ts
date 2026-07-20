import type { Scene } from "./Scene";

export class SceneManager {

  private current?: Scene;

  enter(scene: Scene) {

    this.current?.exit();

    this.current = scene;

    this.current.enter();
  }

  currentScene() {
    return this.current;
  }
}