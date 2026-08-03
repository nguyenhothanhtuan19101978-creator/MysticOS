/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Operation v1.0
 *
 * Responsibility:
 * - Translate Action Contract into Operation State
 * - Prepare operational runtime signal
 *
 * Boundary:
 * - Operation preparation only
 * - No actual healing execution
 * - No governance decision
 * - No authorization creation
 */


import type {
    RuntimeHealingActionContractState
} from "../action/RuntimeHealingActionContractState";


import type {
    RuntimeHealingOperationState
} from "./RuntimeHealingOperationState";



export class RuntimeHealingOperation {



    public prepare(
        contract:
            RuntimeHealingActionContractState
    ):
        RuntimeHealingOperationState {


        return {


            module:
                "RUNTIME_HEALING_OPERATION",


            status:
                this.mapStatus(
                    contract.status
                ),


            reason:
                this.mapReason(
                    contract.status
                ),


            evidenceId:
                contract.evidenceId,


            confidence:
                contract.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingActionContractState["status"]
    ):
        RuntimeHealingOperationState["status"] {


        switch (
            status
        ) {


            case "DEFINED":

                return "READY";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingActionContractState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "DEFINED":

                return (
                    "Healing operation prepared."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing operation waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Healing operation blocked."
                );
        }
    }
}