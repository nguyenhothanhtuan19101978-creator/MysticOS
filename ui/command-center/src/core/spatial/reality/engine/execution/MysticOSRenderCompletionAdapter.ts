export class MysticOSRenderCompletionAdapter {



complete(
execution:{ frameId: string }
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
