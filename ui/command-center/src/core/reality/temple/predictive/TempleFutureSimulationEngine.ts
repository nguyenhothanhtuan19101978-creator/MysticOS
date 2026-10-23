
import type {
TempleFutureState
}
from "./TempleFutureState";


export class TempleFutureSimulationEngine {



simulate(
states:TempleFutureState[]
){


return states.map(
state=>({


scenario:
state.scenario,


impact:
state.impact,


probability:
state.probability


})
);


}


}

