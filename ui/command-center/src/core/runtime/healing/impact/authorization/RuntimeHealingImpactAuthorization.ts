/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Authorization v1.0
 *
 * Responsibility:
 * - Translate approval gate state
 * - Represent authorization boundary
 *
 * Boundary:
 * - Permission boundary only
 * - No self authorization
 * - No impact execution
 * - No mutation
 */


import type {
    RuntimeHealingImpactApprovalGateState
} from "../approval/RuntimeHealingImpactApprovalGateState";


import type {
    RuntimeHealingImpactAuthorizationState
} from "./RuntimeHealingImpactAuthorizationState";



export class RuntimeHealingImpactAuthorization {



    public authorize(
        approval:
            RuntimeHealingImpactApprovalGateState
    ):
        RuntimeHealingImpactAuthorizationState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_AUTHORIZATION",


            status:
                this.mapStatus(
                    approval.status
                ),


            reason:
                this.mapReason(
                    approval.status
                ),


            evidenceId:
                approval.evidenceId,


            confidence:
                approval.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactApprovalGateState["status"]
    ):
        RuntimeHealingImpactAuthorizationState["status"] {


        switch (
            status
        ) {


            case "READY":

                return "AUTHORIZED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "DENIED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactApprovalGateState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "READY":

                return (
                    "Healing impact authorization granted by approved boundary."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing impact authorization waiting for governance approval."
                );


            case "BLOCKED":

                return (
                    "Healing impact authorization denied by boundary."
                );
        }
    }
}