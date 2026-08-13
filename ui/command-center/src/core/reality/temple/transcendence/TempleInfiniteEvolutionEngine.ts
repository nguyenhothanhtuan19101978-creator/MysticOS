
import type {
TempleEvolutionCycle
}
from "./TempleEvolutionCycle";


export class TempleInfiniteEvolutionEngine {



evolve(
cycle:TempleEvolutionCycle
){


return {


...cycle,


cycle:
cycle.cycle + 1,


growth:
Math.min(
cycle.growth + 0.01,
1
),


timestamp:
Date.now()


};


}


}

