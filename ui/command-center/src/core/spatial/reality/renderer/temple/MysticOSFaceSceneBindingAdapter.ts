export class MysticOSFaceSceneBindingAdapter {



connect(
face:any,
scene:any
){

return {


face:
face.id,


scene:
scene.sceneId,


connected:true


};


}


}
