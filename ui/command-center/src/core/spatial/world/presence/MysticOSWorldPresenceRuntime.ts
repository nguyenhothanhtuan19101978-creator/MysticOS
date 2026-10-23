import type {
MysticOSWorldPresenceContract
}
from "./MysticOSWorldPresenceContract";


export class MysticOSWorldPresenceRuntime {


private presence =
new Map<
string,
MysticOSWorldPresenceContract
>();



update(
state:MysticOSWorldPresenceContract
){

this.presence.set(
state.worldId,
state
);

}



get(
worldId:string
){

return this.presence.get(worldId);

}



all(){

return Array.from(
this.presence.values()
);

}


}
