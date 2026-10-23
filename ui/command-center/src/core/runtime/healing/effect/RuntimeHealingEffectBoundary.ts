/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Effect Boundary v1.0
 *
 * Responsibility:
 * - Translate operational runtime state
 * - Prepare final effect permission signal
 *
 * Boundary:
 * - Safety validation only
 * - No healing effect execution
 * - No governance decision
 * - No mutation
 */


import type {
    RuntimeHealingOperationalRuntimeState
} from "../operational/RuntimeHealingOperationalRuntimeState";


import type {
    RuntimeHealingEffectBoundaryState
} from "./RuntimeHealingEffectBoundaryState";



export class RuntimeHealingEffectBoundary {



    public validate(
        runtime:
            RuntimeHealingOperationalRuntimeState
    ):
        RuntimeHealingEffectBoundaryState {


        return {


            module:
                "RUNTIME_HEALING_EFFECT_BOUNDARY",


            status:
                this.mapStatus(
                    runtime.status
                ),


            reason:
                this.mapReason(
                    runtime.status
                ),


            evidenceId:
                runtime.evidenceId,


            confidence:
                runtime.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingOperationalRuntimeState["status"]
    ):
        RuntimeHealingEffectBoundaryState["status"] {


        switch (
            status
        ) {


            case "INITIALIZED":

                return "PERMITTED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingOperationalRuntimeState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "INITIALIZED":

                return (
                    "Healing effect boundary permitted."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing effect boundary waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Healing effect boundary blocked."
                );
        }
    }
}