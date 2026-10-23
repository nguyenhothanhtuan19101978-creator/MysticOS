import type {
MysticOSRealityConsciousnessSyncContract
}
from "./MysticOSRealityConsciousnessSyncContract";


export class MysticOSRealityConsciousnessSyncRuntime {



private states =
new Map<
string,
MysticOSRealityConsciousnessSyncContract
>();



synchronize(
state:MysticOSRealityConsciousnessSyncContract
){

this.states.set(
state.realityId,
{

...state,

synchronized:true

}

);

}



get(
id:string
){

return this.states.get(id);

}



all(){

return Array.from(
this.states.values()
);

}


}
