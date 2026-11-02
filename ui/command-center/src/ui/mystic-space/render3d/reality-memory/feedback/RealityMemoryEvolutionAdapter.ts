
import type { RealityMemoryEvolutionFeedbackState } from "../contracts/RealityMemoryEvolutionFeedbackState";

export class RealityMemoryEvolutionAdapter {


adapt(

feedback: RealityMemoryEvolutionFeedbackState

){


return {


memoryEvolutionEnabled:true,


evolutionState:

feedback,


timestamp:

Date.now()


};


}


}



