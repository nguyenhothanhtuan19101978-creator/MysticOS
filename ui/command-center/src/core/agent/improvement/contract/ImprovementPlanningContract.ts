import type {

    ImprovementPlanContract

} from "./ImprovementPlanContract";



export interface ImprovementPlanningContract {


    createPlan(

        issue:

            unknown

    ): ImprovementPlanContract;
}