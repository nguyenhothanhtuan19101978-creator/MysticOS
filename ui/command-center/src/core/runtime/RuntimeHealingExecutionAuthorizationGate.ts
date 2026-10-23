/**
 * MysticOS Runtime Healing Execution Authorization Gate v1.0
 *
 * Role:
 * - Final boundary before execution
 * - Validate governance decision
 * - Prevent unauthorized runtime action
 * - No execution capability
 */


import type {

    RuntimeHealingGovernanceDecision

}
from "./RuntimeHealingGovernanceDecisionAdapter";





export type ExecutionAuthorizationStatus =

    | "AUTHORIZED"
    | "BLOCKED";







export interface RuntimeHealingExecutionAuthorization {


    component:string;


    action:string;


    status:
        ExecutionAuthorizationStatus;


    authorized:boolean;


    reason:string;


    authority:string;


}







export class RuntimeHealingExecutionAuthorizationGate {





    authorize(

        decision:

            RuntimeHealingGovernanceDecision

    ):

    RuntimeHealingExecutionAuthorization {





        if(

            decision.status !== "APPROVED"

        ){

            return {


                component:
                    decision.component,


                action:
                    decision.action,


                status:
                    "BLOCKED",


                authorized:
                    false,


                reason:
                    "Governance decision is not approved.",


                authority:
                    decision.authority


            };

        }







        if(

            decision.executable !== true

        ){

            return {


                component:
                    decision.component,


                action:
                    decision.action,


                status:
                    "BLOCKED",


                authorized:
                    false,


                reason:
                    "Execution authority not granted.",


                authority:
                    decision.authority


            };

        }







        return {


            component:
                decision.component,


            action:
                decision.action,


            status:
                "AUTHORIZED",


            authorized:
                true,


            reason:
                "Execution authorization granted.",


            authority:
                decision.authority


        };


    }



}





export const runtimeHealingExecutionAuthorizationGate =

    new RuntimeHealingExecutionAuthorizationGate();