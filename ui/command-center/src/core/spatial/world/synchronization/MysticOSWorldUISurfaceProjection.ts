export class MysticOSWorldUISurfaceProjection {


project(
runtime:any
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
