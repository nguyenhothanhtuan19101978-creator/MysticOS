import type {
MysticOSRealityLayerContract
}
from "./MysticOSRealityLayerContract";


export class MysticOSRealityLayerRuntime {


private layers =
new Map<
string,
MysticOSRealityLayerContract
>();



register(
layer:MysticOSRealityLayerContract
){

this.layers.set(
layer.id,
layer
);

}



get(
id:string
){

return this.layers.get(id);

}



active(){

return Array.from(
this.layers.values()
)
.filter(
layer=>layer.active
);

}



}
