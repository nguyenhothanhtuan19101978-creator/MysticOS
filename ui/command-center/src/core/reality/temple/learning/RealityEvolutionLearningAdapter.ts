import type {
 RealityEvolutionVerificationContract
} from "../verification/RealityEvolutionVerificationContract";


import type {
 RealityEvolutionLearningContract
} from "./RealityEvolutionLearningContract";


export class RealityEvolutionLearningAdapter {


 adapt(
 verification:
 RealityEvolutionVerificationContract
 ):
 RealityEvolutionLearningContract {


 const verified =
    verification.verified;


 return {


    learningState:
        verified
        ? "learned"
        : "insufficient",


    confidence:
        verification.confidence,


    improvementSignal:
        verified
        ? "optimize_future_evolution"
        : "await_more_evidence",


    source:
        "verification_layer"

 };


 }


}
