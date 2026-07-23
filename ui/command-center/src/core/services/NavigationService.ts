import type { IService } from "../kernel/types";
import { kernel } from "../kernel";


export class NavigationService implements IService {

  id = "navigation";


  private currentWorld =
    "command-center";


  async initialize(): Promise<void> {

    this.currentWorld =
      "command-center";

  }


  async start(): Promise<void> {

    kernel.eventBus.emit(
      "navigation.ready",
      {
        world: this.currentWorld
      }
    );

  }


  async stop(): Promise<void> {

  }


  async dispose(): Promise<void> {

  }


  enter(world: string): void {

    this.currentWorld = world;


    kernel.eventBus.emit(
      "world.enter",
      {
        world
      }
    );

  }


  getCurrentWorld(): string {

    return this.currentWorld;

  }

}