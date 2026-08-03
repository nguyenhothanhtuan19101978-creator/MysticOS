/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Boundary v1.0
 *
 * Responsibility:
 * - Translate controlled executor state
 * - Prepare final impact safety signal
 *
 * Boundary:
 * - Impact validation only
 * - No actual healing impact execution
 * - No governance decision
 * - No mutation
 */


import type {
    RuntimeHealingControlledEffectExecutorState
} from "../executor/controlled/RuntimeHealingControlledEffectExecutorState";


import type {
    RuntimeHealingImpactBoundaryState
} from "./RuntimeHealingImpactBoundaryState";



export class RuntimeHealingImpactBoundary {



    public validate(
        executor:
            RuntimeHealingControlledEffectExecutorState
    ):
        RuntimeHealingImpactBoundaryState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_BOUNDARY",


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
            RuntimeHealingControlledEffectExecutorState["status"]
    ):
        RuntimeHealingImpactBoundaryState["status"] {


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
            RuntimeHealingControlledEffectExecutorState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "READY":

                return (
                    "Healing impact boundary approved."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing impact boundary waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Healing impact boundary blocked."
                );
        }
    }
}