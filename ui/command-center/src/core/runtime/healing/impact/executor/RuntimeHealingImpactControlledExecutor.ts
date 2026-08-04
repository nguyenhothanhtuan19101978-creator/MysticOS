/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Controlled Executor v1.0
 *
 * Responsibility:
 * - Translate authorization state
 * - Prepare controlled execution boundary
 *
 * Boundary:
 * - Execution preparation only
 * - No healing impact execution
 * - No authorization bypass
 * - No mutation
 */


import type {
    RuntimeHealingImpactAuthorizationGateState
} from "../authorization/gate/RuntimeHealingImpactAuthorizationGateState";


import type {
    RuntimeHealingImpactControlledExecutorState
} from "./RuntimeHealingImpactControlledExecutorState";



export class RuntimeHealingImpactControlledExecutor {



    public prepare(
        authorization:
            RuntimeHealingImpactAuthorizationGateState
    ):
        RuntimeHealingImpactControlledExecutorState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_CONTROLLED_EXECUTOR",


            status:
                this.mapStatus(
                    authorization.status
                ),


            reason:
                this.mapReason(
                    authorization.status
                ),


            evidenceId:
                authorization.evidenceId,


            confidence:
                authorization.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactAuthorizationGateState["status"]
    ):
        RuntimeHealingImpactControlledExecutorState["status"] {


        switch(status) {


            case "AUTHORIZED":

                return "READY";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactAuthorizationGateState["status"]
    ):
        string {


        switch(status) {


            case "AUTHORIZED":

                return (
                    "Controlled executor ready after authorization."
                );


            case "WAITING_REVIEW":

                return (
                    "Controlled executor waiting for authorization."
                );


            case "BLOCKED":

                return (
                    "Controlled executor blocked."
                );
        }
    }
}