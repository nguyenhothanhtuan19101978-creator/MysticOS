import { kernel } from "../kernel";
import { WorldRenderer } from "../world/WorldRenderer";

export class SpatialRuntime {

  private activeWorld = "command-center";

  private worldRenderer: WorldRenderer | null = null;

  /**
   * Initialize runtime
   */
  async initialize(): Promise<void> {

    const worldService = kernel.get<any>("world");

    if (worldService) {

      this.activeWorld =
        worldService.getCurrentWorld();

      this.worldRenderer =
        new WorldRenderer(worldService);

    }

  }

  /**
   * Enter another world
   */
  enter(worldId: string): boolean {

    const worldService =
      kernel.get<any>("world");

    if (!worldService) {

      return false;

    }

    const success =
      worldService.enterWorld(worldId);

    if (success) {

      this.activeWorld = worldId;

    }

    return success;

  }

  /**
   * Current world id
   */
  getActiveWorld(): string {

    return this.activeWorld;

  }

  /**
   * Current world info
   */
  getWorld() {

    const worldService =
      kernel.get<any>("world");

    if (!worldService) {

      return null;

    }

    return worldService.getWorld();

  }

  /**
   * Visualization state
   */
  getVisualState() {

    if (!this.worldRenderer) {

      return null;

    }

    return this.worldRenderer.getVisualState();

  }

  /**
   * Refresh renderer after world changed
   */
  refresh(): void {

    const worldService =
      kernel.get<any>("world");

    if (!worldService) {

      return;

    }

    this.worldRenderer =
      new WorldRenderer(worldService);

  }

}