export class EvolutionValidator {


validate(proposal:{ confidence: number }){


return {


approved:
proposal.confidence > 0.8,


reason:
"Architect and Reality validation required"


};


}


}
