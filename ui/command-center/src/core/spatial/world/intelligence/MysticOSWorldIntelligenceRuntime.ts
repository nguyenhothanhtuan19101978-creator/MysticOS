import type {
MysticOSWorldIntelligenceStateContract
}
from "./MysticOSWorldIntelligenceStateContract";


export class MysticOSWorldIntelligenceRuntime {


private states =
new Map<
string,
MysticOSWorldIntelligenceStateContract
>();



update(
state:MysticOSWorldIntelligenceStateContract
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
