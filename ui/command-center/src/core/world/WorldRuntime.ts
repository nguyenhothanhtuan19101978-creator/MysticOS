import {
  worldGraph
} from "./WorldGraph";



export class WorldRuntime {


  getWorld(){

    return worldGraph;

  }



  findNode(
    id:string
  ){

    return worldGraph.getNode(
      id
    );

  }



  getNodes(){

    return worldGraph.getNodes();

  }



}



export const worldRuntime =
  new WorldRuntime();