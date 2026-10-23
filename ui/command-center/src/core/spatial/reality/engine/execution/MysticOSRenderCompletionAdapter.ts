export class MysticOSRenderCompletionAdapter {



complete(
execution:any
){

return {


frameId:
execution.frameId,


completed:true,


state:
"render-complete"


};


}


}
