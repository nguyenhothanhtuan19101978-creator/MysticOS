/**
 * MCK-BRIDGE-002.4.1
 * Machine Execution Feedback Adapter
 */


import type {
    ExecutionFeedbackContract
} from "./ExecutionFeedbackContract";


import type {
    ExecutionFeedbackResult
} from "./ExecutionFeedbackResult";


export class MachineExecutionFeedbackAdapter {


    process(
        feedback: ExecutionFeedbackContract
    ): ExecutionFeedbackResult {


        if (
            feedback.status === "FAILED"
        ) {

            return {

                executionId:
                    feedback.executionId,


                status:
                    "REJECTED",


                reason:
                    "Execution failed and requires review",


                timestamp:
                    new Date().toISOString()

            };

        }


        return {

            executionId:
                feedback.executionId,


            status:
                "ACCEPTED",


            reason:
                "Execution feedback accepted into evidence flow",


            timestamp:
                new Date().toISOString()

        };

    }

}