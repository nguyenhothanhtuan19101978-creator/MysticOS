export class MysticOSIntelligenceRenderBridge {



apply(
decision:{ action: unknown },
frame:{ frameId: string }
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
