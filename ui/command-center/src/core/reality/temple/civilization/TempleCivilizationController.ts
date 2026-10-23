
import {
TempleSelfEvolutionEngine
}
from "./TempleSelfEvolutionEngine";


import {
TempleCivilizationMemoryEngine
}
from "./TempleCivilizationMemoryEngine";

import type { TempleEvolutionState } from "./TempleEvolutionState";
import type { TempleCultureMemory } from "./TempleCultureMemory";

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
  state: TempleEvolutionState,
  culture: TempleCultureMemory
) {


this.memory.store(
culture
);



return this.evolution.evolve(
state
);


}


}

