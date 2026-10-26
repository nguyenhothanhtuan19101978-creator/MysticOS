export class MysticOSWorldUISurfaceProjection {


project(
runtime:{ worldId: string; synced: boolean }
){

return {


worldId:
runtime.worldId,


status:
runtime.synced
?
"visible"
:
"pending",


surface:
"mystic-world"


};


}


}
