import {
EvolutionPlanner
}
from "./EvolutionPlanner";


import {
EvolutionValidator
}
from "./EvolutionValidator";


export class InterfaceEvolutionEngine {


planner =
new EvolutionPlanner();


validator =
new EvolutionValidator();



evolve(observation:string){


const proposal =
this.planner.create(
observation
);



return {


proposal,


validation:
this.validator.validate(
proposal
)


};


}


}
