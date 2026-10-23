import type {
 RealityEvolutionAwarenessContract
} from "../awareness/RealityEvolutionAwarenessContract";


import type {
 RealityEvolutionReflectionContract
} from "./RealityEvolutionReflectionContract";


export class RealityEvolutionReflectionAdapter {


 adapt(
 awareness:
 RealityEvolutionAwarenessContract,

 previousStage:string
 ):
 RealityEvolutionReflectionContract {


 const changed =
    previousStage !== awareness.evolutionStage;


 return {


    reflectionId:
        crypto.randomUUID(),


    previousStage,


    currentStage:
        awareness.evolutionStage,


    improvementDetected:
        changed,


    insight:
        changed
        ? "evolution_progress_detected"
        : "state_continuity_confirmed"


 };


 }

}
