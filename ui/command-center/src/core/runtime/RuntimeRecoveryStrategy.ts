// src/core/runtime/RuntimeRecoveryStrategy.ts


import type {
    RuntimeFailureReport
} from "./RuntimeFailureDetector";







/**
 * Recovery action
 */
export type RuntimeRecoveryAction =

    | "RESTART"

    | "STOP"

    | "IGNORE"

    | "ESCALATE";







/**
 * Recovery Plan
 */
export interface RuntimeRecoveryPlan {


    id:string;


    runtime:string;


    action:RuntimeRecoveryAction;


    reason:string;


    retry:number;


    createdAt:number;


}







/**
 * Runtime Recovery Strategy
 *
 * Decides how MysticOS
 * should recover from runtime failures.
 */
export class RuntimeRecoveryStrategy {




    private readonly maxRetry =
        3;







    /**
     * Create recovery plan
     */
    createPlan(
        failure:
        RuntimeFailureReport
    ):
    RuntimeRecoveryPlan {


        return {


            id:
                failure.id,



            runtime:
                failure.name,



            action:
                this.decideAction(
                    failure
                ),



            reason:
                failure.message,



            retry:
                this.getRetryCount(
                    failure
                ),



            createdAt:
                Date.now()


        };

    }







    /**
     * Decide recovery action
     */
    private decideAction(
        failure:
        RuntimeFailureReport
    ):
    RuntimeRecoveryAction {



        switch(
            failure.severity
        ){


            case "CRITICAL":

                return "RESTART";



            case "HIGH":

                return "RESTART";



            case "MEDIUM":

                return "RESTART";



            case "LOW":

                return "IGNORE";



            default:

                return "ESCALATE";


        }


    }







    /**
     * Retry policy
     */
    private getRetryCount(
        failure:
        RuntimeFailureReport
    ):
    number {


        switch(
            failure.severity
        ){


            case "CRITICAL":

                return this.maxRetry;



            case "HIGH":

                return 2;



            case "MEDIUM":

                return 1;



            default:

                return 0;


        }


    }







    /**
     * Validate recovery plan
     */
    canRecover(
        plan:
        RuntimeRecoveryPlan
    ):
    boolean {


        return (

            plan.action !== "IGNORE"

            &&

            plan.retry >= 0

        );


    }







    /**
     * Strategy explanation
     */
    explain(
        plan:
        RuntimeRecoveryPlan
    ){


        return {


            runtime:
                plan.runtime,


            decision:
                plan.action,


            retry:
                plan.retry,


            reason:
                plan.reason


        };


    }


}
