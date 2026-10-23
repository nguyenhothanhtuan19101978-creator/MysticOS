export class MysticOSEntityReactionProjection {


project(
reaction: { entityId: string; visualEffect: string; auraIntensity: number; movementModifier: number }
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
