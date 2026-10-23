import {
 RealityEvolutionIdentityAdapter
} from "../RealityEvolutionIdentityAdapter";


export function RealityEvolutionIdentityTest(){


 const adapter =
 new RealityEvolutionIdentityAdapter();


 const result =
 adapter.adapt({

    continuityId:"c1",

    previousState:
    "maturity_verified",

    currentState:
    "autonomous",

    preserved:true,

    timestamp:Date.now()

 });


 return (

 result.active===true
 &&
 result.evolutionStage==="autonomous"

 );


}
