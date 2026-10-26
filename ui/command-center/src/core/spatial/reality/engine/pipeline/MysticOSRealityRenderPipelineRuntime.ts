export class MysticOSRealityRenderPipelineRuntime {


private pipelineStages:string[] = [

"scene",
"camera",
"lighting",
"material",
"frame",
"surface"

];



execute(
context:unknown
){

const result = {


pipeline:
"mysticos-reality-pipeline",


stages:
this.pipelineStages,


context,


state:
"pipeline-complete"


};


return result;

}



getStages(){

return this.pipelineStages;

}


}
