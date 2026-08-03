/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Action Contract v1.0
 *
 * Responsibility:
 * - Translate action boundary state
 * - Prepare healing action contract signal
 *
 * Boundary:
 * - Contract definition only
 * - No healing execution
 * - No governance decision
 * - No mutation
 */


import type {
    RuntimeHealingActionExecutionBoundaryState
} from "./RuntimeHealingActionExecutionBoundaryState";


import type {
    RuntimeHealingActionContractState
} from "./RuntimeHealingActionContractState";



export class RuntimeHealingActionContract {



    public define(
        boundary:
            RuntimeHealingActionExecutionBoundaryState
    ):
        RuntimeHealingActionContractState {


        return {


            module:
                "RUNTIME_HEALING_ACTION_CONTRACT",


            status:
                this.mapStatus(
                    boundary.status
                ),


            reason:
                this.mapReason(
                    boundary.status
                ),


            evidenceId:
                boundary.evidenceId,


            confidence:
                boundary.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingActionExecutionBoundaryState["status"]
    ):
        RuntimeHealingActionContractState["status"] {


        switch (
            status
        ) {


            case "PERMITTED":

                return "DEFINED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingActionExecutionBoundaryState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "PERMITTED":

                return (
                    "Healing action contract defined."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing action contract waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Healing action contract blocked."
                );
        }
    }
}