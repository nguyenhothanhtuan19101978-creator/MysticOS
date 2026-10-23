export class MysticOSTempleSpatialSurfaceBridge {



connect(
surface:any,
temple:any
){

return {


surface:
surface.surfaceId,


temple:
temple.templeId,


state:
"temple-surface-connected"


};


}


}
