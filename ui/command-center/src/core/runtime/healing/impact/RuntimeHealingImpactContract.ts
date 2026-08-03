/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Contract v1.0
 *
 * Responsibility:
 * - Translate impact boundary state
 * - Prepare controlled impact contract
 *
 * Boundary:
 * - Impact definition only
 * - No real impact execution
 * - No governance decision
 * - No mutation
 */


import type {
    RuntimeHealingImpactBoundaryState
} from "./RuntimeHealingImpactBoundaryState";


import type {
    RuntimeHealingImpactContractState
} from "./RuntimeHealingImpactContractState";



export class RuntimeHealingImpactContract {



    public define(
        boundary:
            RuntimeHealingImpactBoundaryState
    ):
        RuntimeHealingImpactContractState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_CONTRACT",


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
            RuntimeHealingImpactBoundaryState["status"]
    ):
        RuntimeHealingImpactContractState["status"] {


        switch (
            status
        ) {


            case "APPROVED":

                return "DEFINED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactBoundaryState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "APPROVED":

                return (
                    "Healing impact contract defined."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing impact contract waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Healing impact contract blocked."
                );
        }
    }
}