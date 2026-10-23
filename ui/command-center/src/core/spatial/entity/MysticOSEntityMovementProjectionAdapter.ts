export class MysticOSEntityMovementProjectionAdapter {


project(
movement:any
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
