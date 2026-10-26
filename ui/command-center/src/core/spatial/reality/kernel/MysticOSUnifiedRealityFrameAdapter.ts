export class MysticOSUnifiedRealityFrameAdapter {


create(
projection:{ id: unknown; ready: boolean }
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
