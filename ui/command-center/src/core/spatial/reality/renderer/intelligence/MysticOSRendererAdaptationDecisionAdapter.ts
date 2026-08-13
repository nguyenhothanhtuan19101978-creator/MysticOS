export class MysticOSRendererAdaptationDecisionAdapter {



decide(
analysis:any
){

return {


action:
"adjust-render-state",


source:
analysis.state


};


}


}
