import {
 RealityEvolutionSimulationAdapter
} from "../RealityEvolutionSimulationAdapter";


export function RealityEvolutionSimulationTest(){


 const adapter =
 new RealityEvolutionSimulationAdapter();


 const result =
 adapter.adapt({

    planId:"plan-1",

    intentId:"intent-1",

    objective:
    "advance_evolution_state",

    priority:100,

    governanceRequired:true

 });


 return (

 result.requiresGovernance===true
 &&
 result.predictedOutcome==="advance_evolution_state"

 );


}
