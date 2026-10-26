export class MysticOSCameraViewProjectionAdapter {



project(
camera:{ cameraId: string; position: Record<string, number>; rotation: Record<string, number> }
){

return {


cameraId:
camera.cameraId,


position:
camera.position,


rotation:
camera.rotation,


state:
"view-ready"


};


}


}
