import type {
 RealityEvolutionPredictionContract
} from "../prediction/RealityEvolutionPredictionContract";


import type {
 RealityEvolutionGovernanceContract
} from "./RealityEvolutionGovernanceContract";


export class RealityEvolutionGovernanceAdapter {


 adapt(
 prediction:
 RealityEvolutionPredictionContract
 ):
 RealityEvolutionGovernanceContract {


 const allowed =
    prediction.confidence >= 80;


 return {

    decision:
        allowed
        ? "ALLOW"
        : "REVIEW",

    confidence:
        prediction.confidence,


    reason:
        allowed
        ? "high evolution confidence"
        : "insufficient confidence",


    executionAllowed:
        allowed

 };

 }


}
