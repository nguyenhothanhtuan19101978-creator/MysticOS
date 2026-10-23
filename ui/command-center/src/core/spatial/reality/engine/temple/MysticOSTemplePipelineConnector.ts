export class MysticOSTemplePipelineConnector {



connect(
temple: { templeId: string },
pipeline: { pipelineId: string }
){

return {


templeId:
temple.templeId,


pipelineId:
pipeline.pipelineId,


state:
"pipeline-connected"


};


}


}
