import type {
 RealityEvolutionPlanningContract
} from "../planning/RealityEvolutionPlanningContract";


import type {
 RealityEvolutionSimulationContract
} from "./RealityEvolutionSimulationContract";


export class RealityEvolutionSimulationAdapter {


 adapt(
 plan:
 RealityEvolutionPlanningContract
 ):
 RealityEvolutionSimulationContract {


 return {


    simulationId:
        crypto.randomUUID(),


    planId:
        plan.planId,


    predictedOutcome:
        plan.objective,


    impactLevel:
        plan.priority,


    requiresGovernance:
        true


 };


 }


}
