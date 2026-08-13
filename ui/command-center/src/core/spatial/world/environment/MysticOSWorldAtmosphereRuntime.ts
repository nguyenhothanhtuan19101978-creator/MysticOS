import type {
MysticOSWorldAtmosphereContract
}
from "./MysticOSWorldAtmosphereContract";


export class MysticOSWorldAtmosphereRuntime {


private atmosphere =
new Map<
string,
MysticOSWorldAtmosphereContract
>();



update(
state:MysticOSWorldAtmosphereContract
){

this.atmosphere.set(
state.worldId,
state
);

}



get(
worldId:string
){

return this.atmosphere.get(worldId);

}



}
