export class MysticOSSpatialToRendererSyncAdapter {


project(
spatial:{ worldId: string }
){

return {


worldId:
spatial.worldId,


rendererState:
"render-ready"


};


}


}
