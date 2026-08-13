export class MysticOSEntityReactionProjection {


project(
reaction:any
){

return {


entityId:
reaction.entityId,


visualState:
reaction.visualEffect,


aura:
reaction.auraIntensity,


motion:
reaction.movementModifier


};


}


}
