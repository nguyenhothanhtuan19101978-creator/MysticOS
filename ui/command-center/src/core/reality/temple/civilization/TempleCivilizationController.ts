
import {
TempleSelfEvolutionEngine
}
from "./TempleSelfEvolutionEngine";


import {
TempleCivilizationMemoryEngine
}
from "./TempleCivilizationMemoryEngine";



export class TempleCivilizationController {


private evolution:
TempleSelfEvolutionEngine;


private memory:
TempleCivilizationMemoryEngine;



constructor(){


this.evolution =
new TempleSelfEvolutionEngine();


this.memory =
new TempleCivilizationMemoryEngine();


}



develop(
state:any,
culture:any
){


this.memory.store(
culture
);



return this.evolution.evolve(
state
);


}


}

