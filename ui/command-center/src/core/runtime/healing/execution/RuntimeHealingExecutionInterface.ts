/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Execution Interface v1.0
 *
 * Responsibility:
 * - Translate runtime adapter state
 * - Provide executor contract signal
 *
 * Boundary:
 * - Contract only
 * - No healing execution
 * - No governance override
 * - No mutation
 */


import type {
    RuntimeHealingRuntimeAdapterState
} from "../runtime/RuntimeHealingRuntimeAdapterState";


import type {
    RuntimeHealingExecutionInterfaceState
} from "./RuntimeHealingExecutionInterfaceState";



export class RuntimeHealingExecutionInterface {



    public expose(
        runtimeAdapter:
            RuntimeHealingRuntimeAdapterState
    ):
        RuntimeHealingExecutionInterfaceState {


        return {


            module:
                "RUNTIME_HEALING_EXECUTION_INTERFACE",


            status:
                this.mapStatus(
                    runtimeAdapter.status
                ),


            reason:
                this.mapReason(
                    runtimeAdapter.status
                ),


            evidenceId:
                runtimeAdapter.evidenceId,


            confidence:
                runtimeAdapter.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingRuntimeAdapterState["status"]
    ):
        RuntimeHealingExecutionInterfaceState["status"] {


        switch (
            status
        ) {


            case "READY":

                return "AVAILABLE";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "UNAVAILABLE";
        }
    }





    private mapReason(
        status:
            RuntimeHealingRuntimeAdapterState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "READY":

                return (
                    "Healing execution interface available."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing execution interface waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Healing execution interface unavailable."
                );
        }
    }
}