/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Operational Runtime v1.0
 *
 * Responsibility:
 * - Translate operation state
 * - Prepare operational runtime capability
 *
 * Boundary:
 * - Runtime preparation only
 * - No healing effect execution
 * - No governance decision
 * - No mutation
 */


import type {
    RuntimeHealingOperationState
} from "../operation/RuntimeHealingOperationState";


import type {
    RuntimeHealingOperationalRuntimeState
} from "./RuntimeHealingOperationalRuntimeState";



export class RuntimeHealingOperationalRuntime {



    public initialize(
        operation:
            RuntimeHealingOperationState
    ):
        RuntimeHealingOperationalRuntimeState {


        return {


            module:
                "RUNTIME_HEALING_OPERATIONAL_RUNTIME",


            status:
                this.mapStatus(
                    operation.status
                ),


            reason:
                this.mapReason(
                    operation.status
                ),


            evidenceId:
                operation.evidenceId,


            confidence:
                operation.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingOperationState["status"]
    ):
        RuntimeHealingOperationalRuntimeState["status"] {


        switch (
            status
        ) {


            case "READY":

                return "INITIALIZED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingOperationState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "READY":

                return (
                    "Operational runtime initialized."
                );


            case "WAITING_REVIEW":

                return (
                    "Operational runtime waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Operational runtime blocked."
                );
        }
    }
}