import type {
 RealityEvolutionReflectionContract
} from "../reflection/RealityEvolutionReflectionContract";


import type {
 RealityEvolutionIntentContract
} from "./RealityEvolutionIntentContract";


export class RealityEvolutionIntentAdapter {


 adapt(
 reflection:
 RealityEvolutionReflectionContract
 ):
 RealityEvolutionIntentContract {


 return {


    intentId:
        crypto.randomUUID(),


    sourceReflection:
        reflection.reflectionId,


    targetEvolution:
        reflection.improvementDetected
        ? "advance_evolution_state"
        : "maintain_current_state",


    priority:
        reflection.improvementDetected
        ? 100
        : 50,


    requiresGovernance:
        true


 };


 }


}
