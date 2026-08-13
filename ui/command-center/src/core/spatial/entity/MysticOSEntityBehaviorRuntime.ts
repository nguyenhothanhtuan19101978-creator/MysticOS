import type {
MysticOSEntityBehaviorStateContract
}
from "./MysticOSEntityBehaviorStateContract";


export class MysticOSEntityBehaviorRuntime {


private states =
new Map<
string,
MysticOSEntityBehaviorStateContract
>();



update(
state:MysticOSEntityBehaviorStateContract
){

this.states.set(
state.entityId,
state
);

}



get(
entityId:string
){

return this.states.get(
entityId
);

}



all(){

return Array.from(
this.states.values()
);

}


}
