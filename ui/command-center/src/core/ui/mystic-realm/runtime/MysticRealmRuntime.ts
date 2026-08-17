export class MysticRealmRuntime {

  private scenes: unknown[] = [];

  createScene(scene: unknown) {

    this.scenes.push(scene);

  }


  getScenes() {

    return this.scenes;

  }

}
