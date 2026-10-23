/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Controller v1.0
 *
 * Responsibility:
 * - Translate impact executor state
 * - Coordinate impact lifecycle state
 *
 * Boundary:
 * - Lifecycle coordination only
 * - No real impact execution
 * - No governance decision
 * - No mutation
 */


import type {
    RuntimeHealingImpactExecutorState
} from "../executor/runtime/RuntimeHealingImpactExecutorState";


import type {
    RuntimeHealingImpactControllerState
} from "./RuntimeHealingImpactControllerState";



export class RuntimeHealingImpactController {



    public control(
        executor:
            RuntimeHealingImpactExecutorState
    ):
        RuntimeHealingImpactControllerState {


        return {

            module:
                "RUNTIME_HEALING_IMPACT_CONTROLLER",


            status:
                this.mapStatus(
                    executor.status
                ),


            reason:
                this.mapReason(
                    executor.status
                ),


            evidenceId:
                executor.evidenceId,


            confidence:
                executor.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactExecutorState["status"]
    ):
        RuntimeHealingImpactControllerState["status"] {


        switch(status) {


            case "READY":

                return "READY";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactExecutorState["status"]
    ):
        string {


        switch(status) {


            case "READY":

                return (
                    "Healing impact controller ready."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing impact controller waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Healing impact controller blocked."
                );
        }
    }
}