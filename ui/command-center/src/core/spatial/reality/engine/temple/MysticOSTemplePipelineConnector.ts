export class MysticOSTemplePipelineConnector {



connect(
temple:any,
pipeline:any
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
