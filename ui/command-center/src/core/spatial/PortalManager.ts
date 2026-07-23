import { worldGraph } from "../world/WorldGraph";


export interface Portal {

 id:string;

 from:string;

 to:string;

}


class PortalManager {


 openPortal(
  from:string,
  target:string
 ){

  const node =
    worldGraph.getNode(from);


  if(!node){

    console.error(
      "Source space not found"
    );

    return false;

  }


  const exists =
    node.portals.some(
 portal =>
 portal.target === target
);

  if(!exists){

    console.error(
      "Portal unavailable"
    );

    return false;

  }


  console.log(
    `🌀 Portal opened:
     ${from} → ${target}`
  );


  return true;

 }


}


export const portalManager =
 new PortalManager();