import type { TempleSurfaceState } from "./TempleSurfaceStateContract";

class TempleSurfaceStateEngine {
  private state: TempleSurfaceState = {
    surfaceId: "",

    state: "IDLE",
  };

  activate(surfaceId: string) {
    this.state = {
      surfaceId,

      state: "ACTIVE",
    };

    return this.state;
  }

  focus(surfaceId: string) {
    this.state = {
      surfaceId,

      state: "FOCUS",
    };

    return this.state;
  }

  getState() {
    return this.state;
  }
}

export const templeSurfaceStateEngine = new TempleSurfaceStateEngine();
