/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Execution Permission v1.0
 *
 * Responsibility:
 * - Translate authorization state
 * - Represent final execution permission boundary
 *
 * Boundary:
 * - Permission boundary only
 * - No impact execution
 * - No self authorization
 * - No mutation
 */


import type {
    RuntimeHealingImpactAuthorizationState
} from "../../authorization/RuntimeHealingImpactAuthorizationState";


import type {
    RuntimeHealingImpactExecutionPermissionState
} from "./RuntimeHealingImpactExecutionPermissionState";



export class RuntimeHealingImpactExecutionPermission {



    public evaluate(
        authorization:
            RuntimeHealingImpactAuthorizationState
    ):
        RuntimeHealingImpactExecutionPermissionState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_EXECUTION_PERMISSION",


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
            RuntimeHealingImpactAuthorizationState["status"]
    ):
        RuntimeHealingImpactExecutionPermissionState["status"] {


        switch (
            status
        ) {


            case "AUTHORIZED":

                return "PERMITTED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "DENIED":

                return "DENIED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactAuthorizationState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "AUTHORIZED":

                return (
                    "Healing impact execution permission granted."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing impact execution permission waiting for authorization."
                );


            case "DENIED":

                return (
                    "Healing impact execution permission denied."
                );
        }
    }
}