export class MysticOSCameraSceneBindingRuntime {



bind(
camera:{ cameraId: string },
scene:{ sceneId: string }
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
