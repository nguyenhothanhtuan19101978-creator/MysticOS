export class EvolutionValidator {


validate(proposal:any){


return {


approved:
proposal.confidence > 0.8,


reason:
"Architect and Reality validation required"


};


}


}
