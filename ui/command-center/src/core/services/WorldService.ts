import type { IService } from "../kernel/types";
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

  }


  async stop(): Promise<void> {

  }


  async dispose(): Promise<void> {

  }


  enterWorld(
    worldId: string
  ): boolean {


    const world =
      WorldRegistry.find(
        item =>
          item.id === worldId
      );


    if (!world) {

      return false;

    }


    this.currentWorld =
      world.id;


    return true;

  }


  getCurrentWorld() {

    return this.currentWorld;

  }


  getWorlds() {

    return WorldRegistry;

  }

}