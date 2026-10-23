export class MysticOSRenderFrameSurfaceAdapter {



adapt(
frame:any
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
