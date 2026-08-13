import type {
MysticOSWorldRuntimeSyncContract
}
from "./MysticOSWorldRuntimeSyncContract";


export class MysticOSWorldRuntimeSyncEngine {


private states =
new Map<
string,
MysticOSWorldRuntimeSyncContract
>();



sync(
state:MysticOSWorldRuntimeSyncContract
){

this.states.set(
state.worldId,
{

...state,

synced:true

}

);

}



get(
worldId:string
){

return this.states.get(
worldId
);

}



all(){

return Array.from(
this.states.values()
);

}


}
