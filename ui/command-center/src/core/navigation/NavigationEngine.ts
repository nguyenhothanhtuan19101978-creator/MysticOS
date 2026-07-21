export class NavigationEngine {
  private currentScene = "command";

  enter(sceneId: string) {
    this.currentScene = sceneId;
    console.log(`Entering ${sceneId}`);
  }

  getCurrentScene() {
    return this.currentScene;
  }
}

export const navigationEngine = new NavigationEngine();