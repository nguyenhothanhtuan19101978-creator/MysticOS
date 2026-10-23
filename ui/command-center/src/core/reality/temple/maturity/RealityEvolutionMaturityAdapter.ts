import type {
 RealityEvolutionOptimizationContract
} from "../optimization/RealityEvolutionOptimizationContract";


import type {
 RealityEvolutionMaturityContract
} from "./RealityEvolutionMaturityContract";


export class RealityEvolutionMaturityAdapter {


 adapt(
 optimization:
 RealityEvolutionOptimizationContract
 ):
 RealityEvolutionMaturityContract {


 const mature =
    optimization.optimizationState==="candidate";


 return {

    maturityLevel:
        mature
        ? "autonomous"
        : "developing",


    score:
        mature
        ? 90
        : 50,


    readiness:
        mature
        ? "READY"
        : "LEARNING",


    autonomous:
        mature

 };

 }

}
