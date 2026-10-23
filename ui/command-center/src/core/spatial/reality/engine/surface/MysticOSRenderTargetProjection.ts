export class MysticOSRenderTargetProjection {



project(
surface: { surfaceId: string; active: boolean }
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
