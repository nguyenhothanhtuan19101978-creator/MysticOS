import {
 RealityEvolutionReflectionAdapter
} from "../RealityEvolutionReflectionAdapter";


export function RealityEvolutionReflectionTest(){


 const adapter =
 new RealityEvolutionReflectionAdapter();


 const result =
 adapter.adapt({

    awarenessId:"a1",

    evolutionStage:
    "autonomous",

    maturity:
    "autonomous",

    identity:
    "identity-1",

    awarenessLevel:100

 },
 "developing");


 return (

 result.improvementDetected===true
 &&
 result.insight==="evolution_progress_detected"

 );


}
