/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Execution Boundary v1.0
 *
 * Responsibility:
 * - Translate controlled executor state
 * - Establish final execution safety boundary
 *
 * Boundary:
 * - Execution boundary only
 * - No healing impact execution
 * - No authorization bypass
 * - No mutation
 */


import type {
    RuntimeHealingImpactControlledExecutorState
} from "../../executor/RuntimeHealingImpactControlledExecutorState";


import type {
    RuntimeHealingImpactExecutionBoundaryState
} from "./RuntimeHealingImpactExecutionBoundaryState";



export class RuntimeHealingImpactExecutionBoundary {



    public validate(
        executor:
            RuntimeHealingImpactControlledExecutorState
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
            RuntimeHealingImpactControlledExecutorState["status"]
    ):
        RuntimeHealingImpactExecutionBoundaryState["status"] {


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
            RuntimeHealingImpactControlledExecutorState["status"]
    ):
        string {


        switch(status) {


            case "READY":

                return (
                    "Impact execution boundary validated."
                );


            case "WAITING_REVIEW":

                return (
                    "Impact execution boundary waiting for authorization."
                );


            case "BLOCKED":

                return (
                    "Impact execution boundary blocked."
                );
        }
    }
}