import type {

    MCKPlannerContext,

    MCKPlannerResult

} from "./MCKPlannerContract";



export class MCKPlannerEngine {



    plan(

        context:
            MCKPlannerContext

    ):
        MCKPlannerResult {



        if(
            !context.governanceApproved
        ){

            return {

                decision:
                    "WAIT_FOR_APPROVAL",


                nextStep:
                    context.currentStep,


                reason:
                    "Governance approval required",


                timestamp:
                    Date.now()

            };

        }



        if(
            !context.executionHealthy
        ){

            return {

                decision:
                    "RECOVER",


                nextStep:
                    "RECOVERY",


                reason:
                    "Execution health failure detected",


                timestamp:
                    Date.now()

            };

        }



        return {


            decision:
                "EXECUTE_NEXT_STEP",


            nextStep:
                `${context.currentStep}.NEXT`,


            reason:
                "Next MCK step selected",


            timestamp:
                Date.now()

        };

    }

}