export class MysticOSFaceSpatialSurfaceAdapter {



attach(
face:any,
surface:any
){

return {


face:
face.id,


surface:
surface.surfaceId,


connected:true


};


}


}
