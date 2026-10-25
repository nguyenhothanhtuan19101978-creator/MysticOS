export class Reality3DSceneRuntime {
  state = {
    active: true,

    cameraMode: "temple",

    timestamp: Date.now(),
  };

  getState() {
    return this.state;
  }
}
