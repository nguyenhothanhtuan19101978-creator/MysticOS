import {
  worldGraph
}
from "../world/WorldGraph";


export class SpatialService {


  getPortals(
    nodeId:string
  ){

    const node =
      worldGraph.getNode(nodeId);



    if(!node){

      return [];

    }



    return node.portals.map(

      portal =>

      worldGraph.getNode(
        portal.target
      )

    )
    .filter(Boolean);


  }



}


export const spatialService =
 new SpatialService();