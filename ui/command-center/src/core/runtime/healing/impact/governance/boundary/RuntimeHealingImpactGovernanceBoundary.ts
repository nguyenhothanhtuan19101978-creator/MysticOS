/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Governance Boundary v1.0
 *
 * Responsibility:
 * - Translate lifecycle coordinator state
 * - Establish governance review boundary
 *
 * Boundary:
 * - Governance coordination only
 * - No impact execution
 * - No authorization grant
 * - No mutation
 */


import type {
    RuntimeHealingImpactLifecycleCoordinatorState
} from "../../lifecycle/coordinator/RuntimeHealingImpactLifecycleCoordinatorState";


import type {
    RuntimeHealingImpactGovernanceBoundaryState
} from "./RuntimeHealingImpactGovernanceBoundaryState";



export class RuntimeHealingImpactGovernanceBoundary {



    public review(
        coordinator:
            RuntimeHealingImpactLifecycleCoordinatorState
    ):
        RuntimeHealingImpactGovernanceBoundaryState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_GOVERNANCE_BOUNDARY",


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
        RuntimeHealingImpactGovernanceBoundaryState["status"] {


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
                    "Impact governance boundary ready."
                );


            case "WAITING_REVIEW":

                return (
                    "Impact governance boundary waiting for review."
                );


            case "BLOCKED":

                return (
                    "Impact governance boundary blocked."
                );
        }
    }
}