import {
 RealityEvolutionLearningAdapter
} from "../RealityEvolutionLearningAdapter";


export function RealityEvolutionLearningTest(){


 const adapter =
 new RealityEvolutionLearningAdapter();


 const result =
 adapter.adapt({

    verified:true,

    confidence:100,

    evidenceCount:1,

    verificationStatus:"VERIFIED"

 });


 return (

 result.learningState==="learned"
 &&
 result.improvementSignal==="optimize_future_evolution"

 );


}
