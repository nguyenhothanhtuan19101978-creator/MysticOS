import type { IService } from "../kernel/types";
import { kernel } from "../kernel";
import { WorldRegistry } from "../world/WorldRegistry";


export class WorldService implements IService {

  id = "world";


  private currentWorld =
    "command-center";


  async initialize(): Promise<void> {

    this.currentWorld =
      "command-center";

  }


  async start(): Promise<void> {

    kernel.eventBus.emit(
      "world.ready",
      {
        world: this.currentWorld
      }
    );

  }


  async stop(): Promise<void> {

  }


  async dispose(): Promise<void> {

  }



  enterWorld(
    worldId: string
  ): boolean {


    const target =
      WorldRegistry.find(
        world =>
          world.id === worldId
      );


    if (!target) {

      return false;

    }


    const previous =
      this.currentWorld;


    this.currentWorld =
      target.id;



    kernel.eventBus.emit(
      "world.entered",
      {
        from: previous,

        to: target.id
      }
    );


    return true;

  }



  getCurrentWorld(): string {

    return this.currentWorld;

  }



  getWorlds() {

    return WorldRegistry;

  }

}