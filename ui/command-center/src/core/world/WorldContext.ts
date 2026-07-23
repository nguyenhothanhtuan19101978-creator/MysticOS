import {
  WorldRegistry
} from "./WorldRegistry";


export class WorldContext {


  private currentWorld =
    "command-center";



  getCurrentWorld(){

    return this.currentWorld;

  }



  enterWorld(
    worldId:string
  ){

    const exists =
      WorldRegistry.some(
        world =>
          world.id === worldId
      );


    if(!exists){

      return false;

    }


    this.currentWorld =
      worldId;


    return true;

  }



  getWorld(){

    return WorldRegistry.find(
      world =>
        world.id === this.currentWorld
    );

  }


}