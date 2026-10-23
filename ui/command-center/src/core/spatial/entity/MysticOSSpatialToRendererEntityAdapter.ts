export class MysticOSSpatialToRendererEntityAdapter {


project(
spatial: { entityId: string }
){

return {


entityId:
spatial.entityId,


rendererState:
"ready"


};


}


}
