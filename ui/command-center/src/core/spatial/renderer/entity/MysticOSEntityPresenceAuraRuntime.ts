import type {
MysticOSEntityPresenceAuraContract
}
from "./MysticOSEntityPresenceAuraContract";


export class MysticOSEntityPresenceAuraRuntime {


private aura =
new Map<
string,
MysticOSEntityPresenceAuraContract
>();



register(
state:MysticOSEntityPresenceAuraContract
){

this.aura.set(
state.entityId,
state
);

}



update(
entityId:string,
intensity:number
){

const current =
this.aura.get(entityId);


if(!current){

return;

}


this.aura.set(
entityId,
{

...current,

intensity

}

);

}



get(
entityId:string
){

return this.aura.get(entityId);

}


}
