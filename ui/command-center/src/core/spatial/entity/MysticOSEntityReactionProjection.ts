export class MysticOSEntityReactionProjection {


project(
reaction:{ entityId: string; visualEffect: string; auraIntensity: unknown; movementModifier: unknown }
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
