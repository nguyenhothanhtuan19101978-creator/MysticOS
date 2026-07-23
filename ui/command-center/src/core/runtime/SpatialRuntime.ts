import { kernel } from "../kernel";


export class SpatialRuntime {


  private activeWorld =
    "command-center";



  async initialize(): Promise<void> {


    const worldService =
      kernel.get<any>(
        "world"
      );


    if (worldService) {

      this.activeWorld =
        worldService.getCurrentWorld();

    }


  }



  enter(
    worldId:string
  ): boolean {


    const worldService =
      kernel.get<any>(
        "world"
      );


    if (!worldService) {

      return false;

    }


    const result =
      worldService.enterWorld(
        worldId
      );


    if(result){

      this.activeWorld =
        worldId;

    }


    return result;

  }



  getActiveWorld(){

    return this.activeWorld;

  }


}