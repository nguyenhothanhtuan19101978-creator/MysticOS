export class MysticOSRenderTargetProjection {



project(
surface:any
){

return {


surfaceId:
surface.surfaceId,


target:
"render-target",


ready:
surface.active


};


}


}
