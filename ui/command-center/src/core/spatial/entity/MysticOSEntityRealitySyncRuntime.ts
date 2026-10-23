import type {
MysticOSEntityRealitySyncContract
}
from "./MysticOSEntityRealitySyncContract";


export class MysticOSEntityRealitySyncRuntime {


private states =
new Map<
string,
MysticOSEntityRealitySyncContract
>();



synchronize(
state:MysticOSEntityRealitySyncContract
){

this.states.set(
state.entityId,
{

...state,

synchronized:true

}

);

}



get(
entityId:string
){

return this.states.get(entityId);

}



all(){

return Array.from(
this.states.values()
);

}


}
