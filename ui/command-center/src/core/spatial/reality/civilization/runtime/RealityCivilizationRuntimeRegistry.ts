import type {
RealityCivilizationMembershipState
}
from "../RealityCivilizationMembershipState";


export class RealityCivilizationRuntimeRegistry {


private members =
new Map<string,RealityCivilizationMembershipState>();


register(
state:RealityCivilizationMembershipState
){

this.members.set(
state.entityId,
state
);

}


get(
entityId:string
){

return this.members.get(entityId);

}


all(){

return [
...this.members.values()
];

}


}
