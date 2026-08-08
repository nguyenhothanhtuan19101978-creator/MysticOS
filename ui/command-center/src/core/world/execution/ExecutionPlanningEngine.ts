import type {
    ExecutionIntentContract
} from "./ExecutionIntentContract";



export type ExecutionStepStatus =

    | "PENDING"

    | "READY"

    | "COMPLETED";





export interface ExecutionStep {


    stepId:
        string;



    action:
        string;



    status:
        ExecutionStepStatus;

}





export interface ExecutionPlan {


    planId:
        string;



    intentId:
        string;



    steps:
        ExecutionStep[];



    createdAt:
        number;

}





export class ExecutionPlanningEngine {



    createPlan(

        intent:
            ExecutionIntentContract

    ):
        ExecutionPlan {



        return {


            planId:
                `PLAN-${Date.now()}`,


            intentId:
                intent.intentId,


            steps:
                [

                    {

                        stepId:
                            "STEP-001",


                        action:
                            intent.actionType,


                        status:
                            "READY"

                    }

                ],


            createdAt:
                Date.now()

        };

    }

}