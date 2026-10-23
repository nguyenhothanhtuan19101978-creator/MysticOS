export class MysticOSFrameDispatcher {



dispatch(
frame:any,
surface:any
){

return {


frameId:
frame.frameId,


surfaceId:
surface.surfaceId,


dispatched:true,


state:
"frame-dispatched"


};


}


}
