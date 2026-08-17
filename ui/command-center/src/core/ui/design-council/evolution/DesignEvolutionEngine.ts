import {
 EvolutionProposalGenerator
}
from "../evolution/EvolutionProposalGenerator";


import {
 EvolutionRuleEvaluator
}
from "../evolution/EvolutionRuleEvaluator";


export class DesignEvolutionEngine {


private generator =
new EvolutionProposalGenerator();


private evaluator =
new EvolutionRuleEvaluator();



createProposal(
surface:string,
reason:string
){


const proposal =
this.generator.generate(
 surface,
 reason
);


return {

 proposal,

 evaluation:
 this.evaluator.evaluate(
  proposal
 )


};


}


}
