export class ScreenRealityActivationRuntime {
  activate(surface: string) {
    return {
      surface,

      visible: true,

      runtimeConnected: true,

      observerReady: true,

      status: "ACTIVE",
    };
  }
}
