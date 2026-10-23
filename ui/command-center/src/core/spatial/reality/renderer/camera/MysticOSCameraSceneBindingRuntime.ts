export class MysticOSCameraSceneBindingRuntime {



bind(
camera:any,
scene:any
){

return {


camera:
camera.cameraId,


scene:
scene.sceneId,


connected:true


};


}


}
