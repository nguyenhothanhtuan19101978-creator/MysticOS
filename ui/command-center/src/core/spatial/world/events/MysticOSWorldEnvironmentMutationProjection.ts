export class MysticOSWorldEnvironmentMutationProjection {


project(
reaction:{ worldId: string; lightingChange: unknown; atmosphereChange: unknown; zoneMutation: unknown }
){

return {


worldId:
reaction.worldId,


lighting:
reaction.lightingChange,


atmosphere:
reaction.atmosphereChange,


mutation:
reaction.zoneMutation


};


}


}
