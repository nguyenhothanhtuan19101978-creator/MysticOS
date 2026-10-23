export class MysticOSWorldAdaptationDecisionAdapter {


decide(
memory:any,
intelligence:any
){

return {


worldId:
intelligence.worldId,


action:
memory.count > 0
?
"evolve-environment"
:
"maintain-state",


confidence:
intelligence.awareness ?? 0


};


}


}
