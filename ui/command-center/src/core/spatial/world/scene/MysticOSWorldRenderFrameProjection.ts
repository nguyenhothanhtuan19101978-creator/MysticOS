export class MysticOSWorldRenderFrameProjection {


project(
scene:{ id: unknown; children: Array<Record<string, unknown>> }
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
