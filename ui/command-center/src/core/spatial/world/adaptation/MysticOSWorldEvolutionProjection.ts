export class MysticOSWorldEvolutionProjection {


project(
decision:any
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
