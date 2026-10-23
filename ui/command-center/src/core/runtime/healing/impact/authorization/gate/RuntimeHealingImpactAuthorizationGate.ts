/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Authorization Gate v1.0
 *
 * Responsibility:
 * - Translate governance boundary state
 * - Control authorization boundary
 *
 * Boundary:
 * - Authorization evaluation only
 * - No impact execution
 * - No governance bypass
 * - No mutation
 */


import type {
    RuntimeHealingImpactGovernanceBoundaryState
} from "../../governance/boundary/RuntimeHealingImpactGovernanceBoundaryState";


import type {
    RuntimeHealingImpactAuthorizationGateState
} from "./RuntimeHealingImpactAuthorizationGateState";



export class RuntimeHealingImpactAuthorizationGate {



    public authorize(
        boundary:
            RuntimeHealingImpactGovernanceBoundaryState
    ):
        RuntimeHealingImpactAuthorizationGateState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_AUTHORIZATION_GATE",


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
            RuntimeHealingImpactGovernanceBoundaryState["status"]
    ):
        RuntimeHealingImpactAuthorizationGateState["status"] {


        switch(status) {


            case "READY":

                return "AUTHORIZED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactGovernanceBoundaryState["status"]
    ):
        string {


        switch(status) {


            case "READY":

                return (
                    "Impact authorization granted by governance boundary."
                );


            case "WAITING_REVIEW":

                return (
                    "Impact authorization waiting for governance approval."
                );


            case "BLOCKED":

                return (
                    "Impact authorization blocked."
                );
        }
    }
}