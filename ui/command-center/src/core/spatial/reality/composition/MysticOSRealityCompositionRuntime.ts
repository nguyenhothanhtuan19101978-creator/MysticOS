import type {
MysticOSRealityInstanceContract
}
from "./MysticOSRealityInstanceContract";


export class MysticOSRealityCompositionRuntime {



private realities =
new Map<
string,
MysticOSRealityInstanceContract
>();



compose(
instance:MysticOSRealityInstanceContract
){

this.realities.set(
instance.id,
instance
);

}



get(
id:string
){

return this.realities.get(id);

}



all(){

return Array.from(
this.realities.values()
);

}


}
