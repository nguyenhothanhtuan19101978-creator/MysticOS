import type {
    ExecutionResult
}
from "../execution/ExecutionResult";


import type {
    ValidationResult
}
from "./ValidationResult";



export class AutomationValidator {



    validate(

        result:ExecutionResult

    ):
    ValidationResult {



        const valid =

            result.success &&

            result.completedSteps ===

            result.totalSteps;




        return {


            executionId:

                result.executionId,



            valid,



            score:

                valid

                ?

                1

                :

                0,



            message:

                valid

                ?

                "Execution completed successfully"

                :

                "Execution validation failed",



            timestamp:

                Date.now()



        };


    }



}





export const automationValidator =

    new AutomationValidator();

