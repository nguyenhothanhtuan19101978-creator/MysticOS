export class MysticOSIntelligenceRenderBridge {



apply(
decision:any,
frame:any
){

return {


frameId:
frame.frameId,


adapted:
true,


decision:
decision.action


};


}


}
