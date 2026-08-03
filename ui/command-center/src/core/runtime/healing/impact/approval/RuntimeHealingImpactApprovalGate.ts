/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Approval Gate v1.0
 *
 * Responsibility:
 * - Translate lifecycle coordinator state
 * - Represent approval boundary state
 *
 * Boundary:
 * - Governance boundary only
 * - No self approval
 * - No impact execution
 * - No mutation
 */


import type {
    RuntimeHealingImpactLifecycleCoordinatorState
} from "../lifecycle/coordinator/RuntimeHealingImpactLifecycleCoordinatorState";


import type {
    RuntimeHealingImpactApprovalGateState
} from "./RuntimeHealingImpactApprovalGateState";



export class RuntimeHealingImpactApprovalGate {



    public evaluate(
        coordinator:
            RuntimeHealingImpactLifecycleCoordinatorState
    ):
        RuntimeHealingImpactApprovalGateState {


        return {

            module:
                "RUNTIME_HEALING_IMPACT_APPROVAL_GATE",


            status:
                this.mapStatus(
                    coordinator.status
                ),


            reason:
                this.mapReason(
                    coordinator.status
                ),


            evidenceId:
                coordinator.evidenceId,


            confidence:
                coordinator.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactLifecycleCoordinatorState["status"]
    ):
        RuntimeHealingImpactApprovalGateState["status"] {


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
            RuntimeHealingImpactLifecycleCoordinatorState["status"]
    ):
        string {


        switch(status) {

            case "READY":

                return (
                    "Healing impact approval gate ready."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing impact approval gate waiting for governance decision."
                );


            case "BLOCKED":

                return (
                    "Healing impact approval gate blocked."
                );
        }
    }
}