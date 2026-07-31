export interface RuntimeInfo {
  version: string;
  state: "BOOTING" | "READY" | "RUNNING" | "SHUTDOWN";
  modules: number;
  uptime: number;
  currentScene: string;
  security: "Enabled" | "Disabled";
}

class RuntimeStore {
  private runtime: RuntimeInfo = {
    version: "0.1.0",
    state: "READY",
    modules: 8,
    uptime: 0,
    currentScene: "command",
    security: "Enabled",
  };

  getRuntime() {
    return this.runtime;
  }

  setScene(scene: string) {
    this.runtime.currentScene = scene;
  }

  tick() {
    this.runtime.uptime++;
  }
}

export const runtimeStore = new RuntimeStore();
