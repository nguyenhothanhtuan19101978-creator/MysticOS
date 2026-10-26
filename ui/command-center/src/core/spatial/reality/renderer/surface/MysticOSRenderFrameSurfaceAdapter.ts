export class MysticOSRenderFrameSurfaceAdapter {



adapt(
frame:{ frameId: string }
){

return {


frameId:
frame.frameId,


surface:
"mysticos-spatial-surface",


ready:true


};


}


}
