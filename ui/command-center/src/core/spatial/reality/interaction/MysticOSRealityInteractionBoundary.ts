export class MysticOSRealityInteractionBoundary {



allow(
interaction:{ strength: number }
){

return {


allowed:
interaction.strength <= 1,


reason:
interaction.strength <= 1
?
"valid-interaction"
:
"restricted"


};


}


}
