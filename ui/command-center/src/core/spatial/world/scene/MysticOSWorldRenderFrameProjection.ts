export class MysticOSWorldRenderFrameProjection {


project(
scene:any
){

return {


sceneId:
scene.id,


objects:
scene.children,


state:
"render-ready"


};


}


}
