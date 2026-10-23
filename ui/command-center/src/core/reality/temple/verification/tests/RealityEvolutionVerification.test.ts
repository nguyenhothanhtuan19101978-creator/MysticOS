import {
 RealityEvolutionVerificationAdapter
} from "../RealityEvolutionVerificationAdapter";


export function RealityEvolutionVerificationTest(){


 const adapter =
 new RealityEvolutionVerificationAdapter();


 const result =
 adapter.adapt({

    executionId:"e1",

    status:"ready",

    action:"evolve_reality_state",

    authorized:true,

    timestamp:Date.now()

 });


 return (

 result.verified===true
 &&
 result.verificationStatus==="VERIFIED"

 );

}
