import { WorldService } from "../services/WorldService";

export class WorldRenderer {

  private world: WorldService;

  constructor(world: WorldService) {

    this.world = world;

  }

  getVisualState() {

    const current = this.world.getWorld();

    return {

      id: current?.id,

      title: current?.title,

      position: current?.position

    };

  }

}