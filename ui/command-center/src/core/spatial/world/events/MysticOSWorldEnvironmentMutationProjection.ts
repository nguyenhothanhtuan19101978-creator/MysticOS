export class MysticOSWorldEnvironmentMutationProjection {


project(
reaction:any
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
