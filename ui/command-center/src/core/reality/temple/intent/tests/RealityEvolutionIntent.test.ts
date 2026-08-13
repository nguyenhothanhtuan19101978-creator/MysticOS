import {
 RealityEvolutionIntentAdapter
} from "../RealityEvolutionIntentAdapter";


export function RealityEvolutionIntentTest(){


 const adapter =
 new RealityEvolutionIntentAdapter();


 const result =
 adapter.adapt({

    reflectionId:"reflection-1",

    previousStage:
    "developing",

    currentStage:
    "autonomous",

    improvementDetected:true,

    insight:
    "evolution_progress_detected"

 });


 return (

 result.requiresGovernance===true
 &&
 result.targetEvolution==="advance_evolution_state"

 );


}
