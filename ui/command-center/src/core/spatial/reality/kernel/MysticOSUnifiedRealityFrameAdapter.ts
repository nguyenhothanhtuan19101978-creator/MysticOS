export class MysticOSUnifiedRealityFrameAdapter {


create(
projection:any
){

return {


frame:
"unified-reality-frame",


realityId:
projection.id,


renderable:
projection.ready


};


}


}
