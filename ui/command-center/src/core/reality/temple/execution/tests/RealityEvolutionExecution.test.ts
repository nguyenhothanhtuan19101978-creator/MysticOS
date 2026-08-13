import {
 RealityEvolutionExecutionAdapter
} from "../RealityEvolutionExecutionAdapter";


export function RealityEvolutionExecutionTest(){


 const adapter =
 new RealityEvolutionExecutionAdapter();


 const result =
 adapter.adapt({

    decision:"ALLOW",

    confidence:95,

    reason:"high evolution confidence",

    executionAllowed:true

 });


 return (

 result.authorized===true
 &&
 result.status==="ready"

 );


}
