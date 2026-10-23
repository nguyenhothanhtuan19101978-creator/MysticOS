import type {

    AutomationPlan

}

from "../AutomationPlan";


import type {

    ExecutionResult

}

from "./ExecutionResult";





export class AutomationExecutionEngine {



    execute(

        plan:AutomationPlan

    ):

    ExecutionResult {



        const totalSteps =

            plan.steps.length;





        return {


            executionId:

                plan.id,



            success:

                totalSteps > 0,



            completedSteps:

                totalSteps,



            totalSteps,



            timestamp:

                Date.now()



        };


    }



}





export const automationExecutionEngine =

    new AutomationExecutionEngine();

