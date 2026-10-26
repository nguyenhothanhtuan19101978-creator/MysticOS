export class MysticOSEntityMovementProjectionAdapter {


project(
movement:{ entityId: string; position: Record<string, number> }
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
