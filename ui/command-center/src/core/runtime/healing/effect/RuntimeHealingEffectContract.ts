/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Effect Contract v1.0
 *
 * Responsibility:
 * - Translate effect boundary state
 * - Prepare healing effect contract signal
 *
 * Boundary:
 * - Contract definition only
 * - No effect execution
 * - No governance decision
 * - No mutation
 */


import type {
    RuntimeHealingEffectBoundaryState
} from "./RuntimeHealingEffectBoundaryState";


import type {
    RuntimeHealingEffectContractState
} from "./RuntimeHealingEffectContractState";



export class RuntimeHealingEffectContract {



    public define(
        boundary:
            RuntimeHealingEffectBoundaryState
    ):
        RuntimeHealingEffectContractState {


        return {


            module:
                "RUNTIME_HEALING_EFFECT_CONTRACT",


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
            RuntimeHealingEffectBoundaryState["status"]
    ):
        RuntimeHealingEffectContractState["status"] {


        switch (
            status
        ) {


            case "PERMITTED":

                return "DEFINED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingEffectBoundaryState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "PERMITTED":

                return (
                    "Healing effect contract defined."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing effect contract waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Healing effect contract blocked."
                );
        }
    }
}