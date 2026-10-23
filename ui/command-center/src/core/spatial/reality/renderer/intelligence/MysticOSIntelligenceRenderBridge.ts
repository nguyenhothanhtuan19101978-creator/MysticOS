export class MysticOSIntelligenceRenderBridge {



apply(
decision: { action: string },
frame: { frameId: string }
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
