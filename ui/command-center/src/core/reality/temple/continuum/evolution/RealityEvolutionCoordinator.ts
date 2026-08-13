// MCK-TEMPLE-REALITY-027
// Reality Evolution Coordinator


import {
    RealityEvolutionDecisionEngine
}
from "./RealityEvolutionDecisionEngine";


import type {
    RealityEvolutionIntelligenceState
}
from "./RealityEvolutionIntelligenceState";



export class RealityEvolutionCoordinator {


    private engine =
        new RealityEvolutionDecisionEngine();



    evolve(
        state:RealityEvolutionIntelligenceState
    ){

        return this.engine.evaluate(
            state
        );

    }


}


export const realityEvolutionCoordinator =
    new RealityEvolutionCoordinator();

