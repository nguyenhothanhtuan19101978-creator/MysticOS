import type {
MysticOSEntityIntelligenceStateContract
}
from "./MysticOSEntityIntelligenceStateContract";


export class MysticOSEntityIntelligenceRuntime {


private states =
new Map<
string,
MysticOSEntityIntelligenceStateContract
>();



update(
state:MysticOSEntityIntelligenceStateContract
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
