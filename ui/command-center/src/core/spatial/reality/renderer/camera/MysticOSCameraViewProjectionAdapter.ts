export class MysticOSCameraViewProjectionAdapter {



project(
camera:any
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
