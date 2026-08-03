/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Controlled Execution Adapter v1.0
 *
 * Responsibility:
 * - Translate execution boundary result
 * - Produce controlled execution readiness state
 *
 * Boundary:
 * - Translation only
 * - No healing execution
 * - No mutation
 * - No authority
 */


import type {
    RuntimeHealingExecutionBoundaryState
} from "../RuntimeHealingExecutionBoundaryState";


import type {
    RuntimeHealingControlledExecutionState
} from "./RuntimeHealingControlledExecutionState";



export class RuntimeHealingControlledExecutionAdapter {



    public adapt(
        boundary:
            RuntimeHealingExecutionBoundaryState
    ):
        RuntimeHealingControlledExecutionState {


        return {


            module:
                "RUNTIME_HEALING_CONTROLLED_EXECUTION",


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
            RuntimeHealingExecutionBoundaryState["status"]
    ):
        RuntimeHealingControlledExecutionState["status"] {


        switch (
            status
        ) {


            case "PERMITTED":

                return "READY";


            case "REVIEW_REQUIRED":

                return "WAITING_REVIEW";


            case "DENIED":

                return "DENIED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingExecutionBoundaryState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "PERMITTED":

                return (
                    "Governance boundary permits controlled execution."
                );


            case "REVIEW_REQUIRED":

                return (
                    "Execution waiting for governance review."
                );


            case "DENIED":

                return (
                    "Execution denied by governance boundary."
                );
        }
    }
}