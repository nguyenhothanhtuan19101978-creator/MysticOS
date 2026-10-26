import {

RealityEvolutionProposalEngine

}
from "./proposal/RealityEvolutionProposalEngine";


import {

RealityEvolutionExecutor

}
from "./executor/RealityEvolutionExecutor";


import {

RealityEvolutionValidator

}
from "./validator/RealityEvolutionValidator";



export class MysticOSRealityEvolutionRuntime {


proposal =
new RealityEvolutionProposalEngine();


executor =
new RealityEvolutionExecutor();


validator =
new RealityEvolutionValidator();



run(signal: Parameters<RealityEvolutionProposalEngine["generate"]>[0]){


const request =
this.proposal.generate(signal);



const evolution =
this.executor.execute(request);



return this.validator.validate(
evolution
);


}


}

