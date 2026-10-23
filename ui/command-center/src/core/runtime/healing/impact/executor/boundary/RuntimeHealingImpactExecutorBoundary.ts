/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Executor Boundary v1.0
 *
 * Responsibility:
 * - Translate execution permission state
 * - Create controlled executor boundary
 *
 * Boundary:
 * - Safety boundary only
 * - No impact execution
 * - No permission escalation
 * - No mutation
 */


import type {
    RuntimeHealingImpactExecutionPermissionState
} from "../../execution/permission/RuntimeHealingImpactExecutionPermissionState";


import type {
    RuntimeHealingImpactExecutorBoundaryState
} from "./RuntimeHealingImpactExecutorBoundaryState";



export class RuntimeHealingImpactExecutorBoundary {



    public prepare(
        permission:
            RuntimeHealingImpactExecutionPermissionState
    ):
        RuntimeHealingImpactExecutorBoundaryState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_EXECUTOR_BOUNDARY",


            status:
                this.mapStatus(
                    permission.status
                ),


            reason:
                this.mapReason(
                    permission.status
                ),


            evidenceId:
                permission.evidenceId,


            confidence:
                permission.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactExecutionPermissionState["status"]
    ):
        RuntimeHealingImpactExecutorBoundaryState["status"] {


        switch(status) {


            case "PERMITTED":

                return "READY";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "DENIED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactExecutionPermissionState["status"]
    ):
        string {


        switch(status) {


            case "PERMITTED":

                return (
                    "Impact executor boundary prepared."
                );


            case "WAITING_REVIEW":

                return (
                    "Impact executor boundary waiting for execution permission."
                );


            case "DENIED":

                return (
                    "Impact executor boundary blocked."
                );
        }
    }
}