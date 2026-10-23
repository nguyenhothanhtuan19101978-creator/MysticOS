import type {
MysticOSTempleSceneBindingContract
}
from "./MysticOSTempleSceneBindingContract";


export class MysticOSTempleSceneBindingRuntime {



private bindings =
new Map<
string,
MysticOSTempleSceneBindingContract
>();



bind(
binding:MysticOSTempleSceneBindingContract
){

this.bindings.set(
binding.templeId,
binding
);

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
