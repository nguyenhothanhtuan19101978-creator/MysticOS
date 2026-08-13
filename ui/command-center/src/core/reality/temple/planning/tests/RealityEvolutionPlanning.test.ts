import {
 RealityEvolutionPlanningAdapter
} from "../RealityEvolutionPlanningAdapter";


export function RealityEvolutionPlanningTest(){


 const adapter =
 new RealityEvolutionPlanningAdapter();


 const result =
 adapter.adapt({

    intentId:"intent-1",

    sourceReflection:
    "reflection-1",

    targetEvolution:
    "advance_evolution_state",

    priority:100,

    requiresGovernance:true

 });


 return (

 result.governanceRequired===true
 &&
 result.objective==="advance_evolution_state"

 );


}
