import type {
    RealityGovernanceFeedbackContract
} from "../governance-feedback/RealityGovernanceFeedbackContract";


import type {
    RealityEvolutionMemoryContract
} from "./RealityEvolutionMemoryContract";


export class RealityEvolutionMemoryAdapter {


    adapt(
        feedback:RealityGovernanceFeedbackContract
    ):RealityEvolutionMemoryContract {


        return {

            memoryId:
                crypto.randomUUID(),

            evolutionState:
                feedback.responseStatus,


            impact:
                feedback.evolutionImpact,


            source:
                feedback.learningSignal,


            timestamp:
                Date.now()

        };

    }

}
