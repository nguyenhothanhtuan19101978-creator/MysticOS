export class MysticOSRenderPipelineContextBuilder {



build(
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
"render-context-ready"


};


}


}
