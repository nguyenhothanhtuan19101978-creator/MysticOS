import type {
  TempleSurfaceState,
  TempleSurfaceLifecycle,
} from "./TempleInteractionSurfaceControllerContract";

class TempleInteractionSurfaceController {
  private surfaces: Map<string, TempleSurfaceState> = new Map();

  mount(surfaceId: string) {
    const state = {
      surfaceId,

      lifecycle: "MOUNTED" as TempleSurfaceLifecycle,

      updatedAt: Date.now(),
    };

    this.surfaces.set(
      surfaceId,

      state,
    );

    return state;
  }

  transition(
    surfaceId: string,

    lifecycle: TempleSurfaceLifecycle,
  ) {
    const next = {
      surfaceId,

      lifecycle,

      updatedAt: Date.now(),
    };

    this.surfaces.set(
      surfaceId,

      next,
    );

    return next;
  }

  get(surfaceId: string) {
    return this.surfaces.get(surfaceId);
  }

  reset(surfaceId: string) {
    return this.transition(
      surfaceId,

      "IDLE",
    );
  }
}

export const templeInteractionSurfaceController =
  new TempleInteractionSurfaceController();
