export class MysticOSRenderPipelineOutputProjection {



project(
result:any
){

return {


pipeline:
result.pipeline,


state:
result.state,


ready:true


};


}


}
