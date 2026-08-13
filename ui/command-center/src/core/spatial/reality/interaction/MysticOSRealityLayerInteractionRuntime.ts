import type {
MysticOSRealityLayerInteractionContract
}
from "./MysticOSRealityLayerInteractionContract";


export class MysticOSRealityLayerInteractionRuntime {



private interactions:
MysticOSRealityLayerInteractionContract[] =
[];




connect(
interaction:MysticOSRealityLayerInteractionContract
){

this.interactions.push(
interaction
);

}



resolve(){

return this.interactions;

}



}
