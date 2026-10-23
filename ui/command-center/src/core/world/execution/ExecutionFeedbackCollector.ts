import type {
    ExecutionPlan
} from "./ExecutionPlanningEngine";



export type ExecutionResultStatus =

    | "SUCCESS"

    | "FAILED"

    | "PARTIAL";





export interface ExecutionFeedbackEvidence {


    feedbackId:
        string;



    planId:
        string;



    intentId:
        string;



    status:
        ExecutionResultStatus;



    message:
        string;



    timestamp:
        number;

}





export class ExecutionFeedbackCollector {



    collect(

        plan:
            ExecutionPlan,

        status:
            ExecutionResultStatus,

        message:
            string

    ):
        ExecutionFeedbackEvidence {



        return {


            feedbackId:
                `FEEDBACK-${Date.now()}`,


            planId:
                plan.planId,


            intentId:
                plan.intentId,


            status,


            message,


            timestamp:
                Date.now()

        };

    }

}