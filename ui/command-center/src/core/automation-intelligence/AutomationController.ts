import type {

    AutomationPlan

}

from "./AutomationPlan";



import type {

    AutomationExecution

}

from "./AutomationExecution";





export class AutomationController {



    start(

        plan:AutomationPlan

    ):

    AutomationExecution {



        return {


            id:

                crypto.randomUUID(),



            planId:

                plan.id,



            currentStep:

                0,



            status:

                "CREATED",



            timestamp:

                Date.now()



        };


    }





    advance(

        execution:AutomationExecution

    ):

    AutomationExecution {



        const nextStep =

            execution.currentStep + 1;





        return {


            ...execution,



            currentStep:

                nextStep,



            status:

                nextStep > 0

                ?

                "RUNNING"

                :

                execution.status,



            timestamp:

                Date.now()



        };


    }



}





export const automationController =

    new AutomationController();

