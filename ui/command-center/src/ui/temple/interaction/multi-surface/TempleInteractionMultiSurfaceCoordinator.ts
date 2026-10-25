import type {
  TempleInteractionSurface,
  TempleSurfacePriority,
} from "./TempleMultiSurfaceCoordinationContract";

class TempleInteractionMultiSurfaceCoordinator {
  private surfaces: Map<TempleInteractionSurface, TempleSurfacePriority> =
    new Map();

  register(surface: TempleInteractionSurface) {
    const priority = this.resolvePriority(surface);

    this.surfaces.set(
      surface,

      {
        surface,

        priority,

        active: false,
      },
    );
  }

  activate(surface: TempleInteractionSurface) {
    const item = this.surfaces.get(surface);

    if (item) {
      item.active = true;
    }

    return this.resolveActiveSurface();
  }

  deactivate(surface: TempleInteractionSurface) {
    const item = this.surfaces.get(surface);

    if (item) {
      item.active = false;
    }

    return this.resolveActiveSurface();
  }

  resolveActiveSurface() {
    return Array.from(this.surfaces.values())

      .filter((surface) => surface.active)

      .sort((a, b) => b.priority - a.priority)[0];
  }

  private resolvePriority(surface: TempleInteractionSurface) {
    switch (surface) {
      case "FOUNDER":
        return 100;

      case "TEMPLE":
        return 90;

      case "INTELLIGENCE":
        return 70;

      case "GOVERNANCE":
        return 60;

      case "COMMAND":
        return 50;
    }
  }
}

export const templeInteractionMultiSurfaceCoordinator =
  new TempleInteractionMultiSurfaceCoordinator();
