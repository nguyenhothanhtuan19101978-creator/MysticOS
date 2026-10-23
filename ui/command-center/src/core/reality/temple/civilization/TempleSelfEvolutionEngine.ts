
import type {
TempleEvolutionState
}
from "./TempleEvolutionState";


export class TempleSelfEvolutionEngine {


evolve(
state:TempleEvolutionState
){


return {


...state,


evolutionLevel:
Math.min(
state.evolutionLevel + 0.01,
1
),


lastEvolution:
Date.now()


};


}


}

