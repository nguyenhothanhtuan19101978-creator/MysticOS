import {

    AutonomousImprovementPlanner

} from "../engine/AutonomousImprovementPlanner";



import type {

    ImprovementPlanContract

} from "../contract/ImprovementPlanContract";



export class ImprovementPlanningSurfaceAdapter {



    private readonly planner:

        AutonomousImprovementPlanner;



    constructor(

        planner?:

            AutonomousImprovementPlanner

    ) {

        this.planner =

            planner ??

            new AutonomousImprovementPlanner();
    }



    createImprovementPlan(

        issue:

            unknown

    ): ImprovementPlanContract {



        return this.planner.createPlan(

            issue

        );
    }
}