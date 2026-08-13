import type {
MysticOSRealityEntityVisualBindingContract
}
from "../entity/MysticOSRealityEntityVisualBindingContract";


export class MysticOSSceneEntityBindingAdapter {


createNode(
binding:MysticOSRealityEntityVisualBindingContract
){

return {

id:binding.spatialNodeId,

type:"reality-entity",

position:{

x:0,

y:0,

z:0

},

children:[]

};

}


}
