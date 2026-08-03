/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Execution Boundary v1.0
 *
 * Responsibility:
 * - Translate controlled impact executor state
 * - Prepare final impact execution safety signal
 *
 * Boundary:
 * - Execution validation only
 * - No real impact execution
 * - No governance decision
 * - No mutation
 */


import type {
    RuntimeHealingControlledImpactExecutorState
} from "../executor/RuntimeHealingControlledImpactExecutorState";


import type {
    RuntimeHealingImpactExecutionBoundaryState
} from "./RuntimeHealingImpactExecutionBoundaryState";



export class RuntimeHealingImpactExecutionBoundary {



    public validate(
        executor:
            RuntimeHealingControlledImpactExecutorState
    ):
        RuntimeHealingImpactExecutionBoundaryState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_EXECUTION_BOUNDARY",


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
            RuntimeHealingControlledImpactExecutorState["status"]
    ):
        RuntimeHealingImpactExecutionBoundaryState["status"] {


        switch (
            status
        ) {


            case "READY":

                return "APPROVED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingControlledImpactExecutorState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "READY":

                return (
                    "Healing impact execution boundary approved."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing impact execution boundary waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Healing impact execution boundary blocked."
                );
        }
    }
}