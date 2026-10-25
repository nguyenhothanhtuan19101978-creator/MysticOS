import type {
    MCKExecutionStep
} from "./MCKExecutionStep";


import type {
    MCKStepResult
} from "./MCKStepResult";



export class MCKStepOrchestrator {


    execute(
        steps:
            MCKExecutionStep[]

    ):
        MCKStepResult[] {


        return steps.map(

            step => ({


                stepId:
                    step.id,



                success:
                    step.execute(),



                timestamp:
                    Date.now()


            })

        );

    }

}