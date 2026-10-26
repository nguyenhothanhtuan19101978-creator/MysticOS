export class MysticOSRealityInteractionDecisionAdapter {



evaluate(
interaction:{ sourceLayer: string; targetLayer: string; interaction: unknown; strength: number }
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
