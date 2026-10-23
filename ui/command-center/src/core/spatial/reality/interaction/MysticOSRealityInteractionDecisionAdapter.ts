export class MysticOSRealityInteractionDecisionAdapter {



evaluate(
interaction:any
){

return {


source:
interaction.sourceLayer,


target:
interaction.targetLayer,


effect:
interaction.interaction,


intensity:
interaction.strength


};


}


}
