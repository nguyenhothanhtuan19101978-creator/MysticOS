export interface ScreenRealityState {
  surface: string;

  visible: boolean;

  runtimeConnected: boolean;

  observerReady: boolean;

  status: "INITIALIZING" | "ACTIVE" | "FAILED";
}
