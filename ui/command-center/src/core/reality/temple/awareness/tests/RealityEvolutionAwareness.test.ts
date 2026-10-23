import {
 RealityEvolutionAwarenessAdapter
} from "../RealityEvolutionAwarenessAdapter";


export function RealityEvolutionAwarenessTest(){


 const adapter =
 new RealityEvolutionAwarenessAdapter();


 const result =
 adapter.adapt({

    identityId:"identity-1",

    evolutionStage:
    "autonomous",

    maturityLevel:
    "autonomous",

    continuity:"c1",

    active:true

 });


 return (

 result.awarenessLevel===100
 &&
 result.evolutionStage==="autonomous"

 );


}
