import {
  worldGraph
} from "../world/WorldGraph";


class SpatialService {


 getCurrentPortals(
  spaceId:string
 ){

  const node =
   worldGraph.getNode(
    spaceId
   );


  if(!node){

    return [];

  }


  return node.portals.map(
   portalId =>
    worldGraph.getNode(
     portalId
    )
  )
  .filter(Boolean);

 }


}


export const spatialService =
 new SpatialService();