export class MysticOSTempleSurfaceRenderAdapter {



attach(
binding:any,
surface:any
){

return {


temple:
binding.templeId,


surface:
surface.surfaceId,


state:
"temple-render-active"


};


}


}
