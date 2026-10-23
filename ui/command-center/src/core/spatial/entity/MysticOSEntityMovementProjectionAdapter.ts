export class MysticOSEntityMovementProjectionAdapter {


project(
movement: { entityId: string; position: unknown }
){

return {


id:
movement.entityId,


position:
movement.position,


type:
"dynamic-spatial-entity"


};


}


}
