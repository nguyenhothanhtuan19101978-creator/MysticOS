import type {
 RealityEvolutionIntentContract
} from "../intent/RealityEvolutionIntentContract";


import type {
 RealityEvolutionPlanningContract
} from "./RealityEvolutionPlanningContract";


export class RealityEvolutionPlanningAdapter {


 adapt(
 intent:
 RealityEvolutionIntentContract
 ):
 RealityEvolutionPlanningContract {


 return {


    planId:
        crypto.randomUUID(),


    intentId:
        intent.intentId,


    objective:
        intent.targetEvolution,


    priority:
        intent.priority,


    governanceRequired:
        true


 };


 }


}
