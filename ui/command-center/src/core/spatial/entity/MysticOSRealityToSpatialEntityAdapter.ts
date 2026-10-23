export class MysticOSRealityToSpatialEntityAdapter {


project(
reality:any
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
