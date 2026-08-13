import type {
MysticOSTempleRealityRenderBindingContract
}
from "./MysticOSTempleRealityRenderBindingContract";


export class MysticOSTempleRealityRenderBindingRuntime {



private bindings =
new Map<
string,
MysticOSTempleRealityRenderBindingContract
>();



bind(
binding:MysticOSTempleRealityRenderBindingContract
){

this.bindings.set(
binding.templeId,
binding
);


return binding;

}



resolve(
templeId:string
){

return this.bindings.get(
templeId
);

}



all(){

return Array.from(
this.bindings.values()
);

}


}
