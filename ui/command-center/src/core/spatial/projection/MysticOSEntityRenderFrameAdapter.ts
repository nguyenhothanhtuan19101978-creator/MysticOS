import type {
MysticOSEntityRenderProjectionContract
}
from "./MysticOSEntityRenderProjectionContract";


export class MysticOSEntityRenderFrameAdapter {


createNode(
projection:MysticOSEntityRenderProjectionContract
){

return {


id:
projection.nodeId,


type:
"entity-render-node",


position:
projection.position,


visible:
projection.visible


};


}


}
