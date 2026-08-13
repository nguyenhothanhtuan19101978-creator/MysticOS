import type {
MysticOSWorldLightingContract
}
from "./MysticOSWorldLightingContract";


export class MysticOSWorldLightingRuntime {


private lights =
new Map<
string,
MysticOSWorldLightingContract
>();



update(
state:MysticOSWorldLightingContract
){

this.lights.set(
state.worldId,
state
);

}



get(
worldId:string
){

return this.lights.get(worldId);

}



all(){

return Array.from(
this.lights.values()
);

}


}
