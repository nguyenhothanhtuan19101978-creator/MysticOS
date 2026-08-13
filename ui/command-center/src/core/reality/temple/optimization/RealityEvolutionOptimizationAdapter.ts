import type {
 RealityEvolutionLearningContract
} from "../learning/RealityEvolutionLearningContract";


import type {
 RealityEvolutionOptimizationContract
} from "./RealityEvolutionOptimizationContract";


export class RealityEvolutionOptimizationAdapter {


 adapt(
 learning:
 RealityEvolutionLearningContract
 ):
 RealityEvolutionOptimizationContract {


 const adaptive =
    learning.learningState==="learned";


 return {


    optimizationState:
        adaptive
        ? "candidate"
        : "observe",


    improvementLevel:
        adaptive
        ? learning.confidence
        : 0,


    proposal:
        adaptive
        ? "optimize_reality_evolution_cycle"
        : "collect_more_learning",


    governanceRequired:true

 };

 }

}
