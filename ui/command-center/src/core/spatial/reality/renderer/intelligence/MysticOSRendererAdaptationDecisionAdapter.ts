export class MysticOSRendererAdaptationDecisionAdapter {



decide(
analysis:{ state: unknown }
){

return {


action:
"adjust-render-state",


source:
analysis.state


};


}


}
