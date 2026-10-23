export class MysticOSRendererAdaptationDecisionAdapter {



decide(
analysis: { state: string }
){

return {


action:
"adjust-render-state",


source:
analysis.state


};


}


}
