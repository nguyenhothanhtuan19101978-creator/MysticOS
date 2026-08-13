import type {
    MysticOSRealityEntityVisualBindingContract
}
from "./MysticOSRealityEntityVisualBindingContract";


export class MysticOSRealityEntityVisualBindingRuntime {


private bindings =
new Map<
string,
MysticOSRealityEntityVisualBindingContract
>();


bind(
binding:MysticOSRealityEntityVisualBindingContract
){

this.bindings.set(
binding.entityId,
binding
);

}



get(
entityId:string
){

return this.bindings.get(
entityId
);

}



all(){

return Array.from(
this.bindings.values()
);

}


}
