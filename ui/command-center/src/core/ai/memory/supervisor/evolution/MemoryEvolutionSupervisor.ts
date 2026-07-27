import {
    evolutionSignalCollector
} from "./EvolutionSignalCollector";


import {
    evolutionDecisionBridge
} from "./EvolutionDecisionBridge";



export class MemoryEvolutionSupervisor {



    cycle(){



        const signals =
            evolutionSignalCollector
            .collect();



        const decision =
            evolutionDecisionBridge
            .evaluate(
                signals
            );



        return {

            signals,

            decision,

            timestamp:
                Date.now()

        };


    }


}



export const memoryEvolutionSupervisor =
    new MemoryEvolutionSupervisor();