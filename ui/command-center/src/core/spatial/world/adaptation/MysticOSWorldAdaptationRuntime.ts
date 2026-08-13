import type {
MysticOSWorldAdaptationStateContract
}
from "./MysticOSWorldAdaptationStateContract";


export class MysticOSWorldAdaptationRuntime {


private states =
new Map<
string,
MysticOSWorldAdaptationStateContract
>();



adapt(
state:MysticOSWorldAdaptationStateContract
){

this.states.set(
state.worldId,
state
);

}



get(
worldId:string
){

return this.states.get(worldId);

}



all(){

return Array.from(
this.states.values()
);

}


}
