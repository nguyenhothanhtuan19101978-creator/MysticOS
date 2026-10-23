export class MysticOSRealityToSpatialEntityAdapter {


project(
reality: { entityId: string }
){

return {


entityId:
reality.entityId,


spatialState:
"projected",


rendererState:
"pending"


};


}


}
