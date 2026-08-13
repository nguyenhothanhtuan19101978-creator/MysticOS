export class MysticOSRenderFrameCompositionAdapter {



compose(
scene:any,
camera:any,
lighting:any,
material:any
){

return {


scene,
camera,
lighting,
material,


state:
"frame-composed"


};


}


}
