export class MysticOSRealityInteractionBoundary {



allow(
interaction:any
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
