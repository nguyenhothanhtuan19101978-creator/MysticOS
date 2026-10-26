export class MysticOSWorldEvolutionProjection {


project(
decision:{ worldId: string; action: unknown; confidence: number }
){

return {


worldId:
decision.worldId,


environmentAction:
decision.action,


evolutionLevel:
decision.confidence


};


}


}
