export class MysticEyesActivationObserver {
  observe(state: any) {
    return {
      observed: true,

      surface: state.surface,

      visualStatus: state.visible ? "VISIBLE" : "NOT_VISIBLE",

      runtimeStatus: state.runtimeConnected ? "CONNECTED" : "DISCONNECTED",
    };
  }
}
