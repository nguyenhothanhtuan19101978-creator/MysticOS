/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Action Execution Boundary v1.0
 *
 * Responsibility:
 * - Translate executor state
 * - Prepare final action safety signal
 *
 * Boundary:
 * - Safety validation only
 * - No healing action execution
 * - No governance override
 * - No mutation
 */


import type {
    RuntimeHealingExecutorState
} from "../executor/RuntimeHealingExecutorState";


import type {
    RuntimeHealingActionExecutionBoundaryState
} from "./RuntimeHealingActionExecutionBoundaryState";



export class RuntimeHealingActionExecutionBoundary {



    public validate(
        executor:
            RuntimeHealingExecutorState
    ):
        RuntimeHealingActionExecutionBoundaryState {


        return {


            module:
                "RUNTIME_HEALING_ACTION_EXECUTION_BOUNDARY",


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
            RuntimeHealingExecutorState["status"]
    ):
        RuntimeHealingActionExecutionBoundaryState["status"] {


        switch (
            status
        ) {


            case "AUTHORIZED":

                return "PERMITTED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingExecutorState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "AUTHORIZED":

                return (
                    "Action execution boundary permitted."
                );


            case "WAITING_REVIEW":

                return (
                    "Action execution boundary waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Action execution boundary blocked."
                );
        }
    }
}