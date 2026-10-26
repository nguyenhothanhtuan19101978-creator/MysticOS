export class MysticOSRenderPipelineOutputProjection {



project(
result:{ pipeline: unknown; state: unknown }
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
