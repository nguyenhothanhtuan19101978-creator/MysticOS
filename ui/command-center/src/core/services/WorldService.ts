import type {
  IService
}
from "../kernel/types";


import {
  WorldContext
}
from "../world/WorldContext";


export class WorldService
implements IService {


  id =
  "world";


  private context =
    new WorldContext();



  async initialize(){

  }



  async start(){

  }



  async stop(){

  }



  async dispose(){

  }



  getCurrentWorld(){

    return this.context
      .getCurrentWorld();

  }



  enterWorld(
    worldId:string
  ){

    const result =
      this.context
        .enterWorld(worldId);


    return result;

  }



  getWorld(){

    return this.context
      .getWorld();

  }


}