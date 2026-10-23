import {
 RealityEvolutionContinuityAdapter
} from "../RealityEvolutionContinuityAdapter";


export function RealityEvolutionContinuityTest(){


 const adapter =
 new RealityEvolutionContinuityAdapter();


 const result =
 adapter.adapt({

    maturityLevel:
    "autonomous",

    score:90,

    readiness:
    "READY",

    autonomous:true

 });


 return (

 result.preserved===true
 &&
 result.currentState==="autonomous"

 );


}
