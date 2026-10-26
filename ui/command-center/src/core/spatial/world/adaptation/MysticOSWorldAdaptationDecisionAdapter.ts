export class MysticOSWorldAdaptationDecisionAdapter {


decide(
memory:{ count: number },
intelligence:{ worldId: string; awareness: number }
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
