import type {
MysticOSEntityMovementContract
}
from "./MysticOSEntityMovementContract";


export class MysticOSEntityMovementRuntime {


private entities =
new Map<
string,
MysticOSEntityMovementContract
>();



spawn(
entity:MysticOSEntityMovementContract
){

this.entities.set(
entity.entityId,
entity
);

}



move(
entityId:string
){

const entity =
this.entities.get(entityId);


if(!entity){

return;

}


this.entities.set(
entityId,
{

...entity,

position:{

x:
entity.position.x +
entity.velocity.x,

y:
entity.position.y +
entity.velocity.y,

z:
entity.position.z +
entity.velocity.z

}

}

);

}



despawn(
entityId:string
){

this.entities.delete(
entityId
);

}



all(){

return Array.from(
this.entities.values()
);

}


}
