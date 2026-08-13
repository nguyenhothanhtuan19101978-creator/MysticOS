import {
 RealityEvolutionOptimizationAdapter
} from "../RealityEvolutionOptimizationAdapter";


export function RealityEvolutionOptimizationTest(){


 const adapter =
 new RealityEvolutionOptimizationAdapter();


 const result =
 adapter.adapt({

    learningState:"learned",

    confidence:90,

    improvementSignal:
    "optimize_future_evolution",

    source:"learning_layer"

 });


 return (

 result.optimizationState==="candidate"
 &&
 result.governanceRequired===true

 );


}
