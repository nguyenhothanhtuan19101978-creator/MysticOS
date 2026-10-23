/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Runtime Adapter v1.0
 *
 * Responsibility:
 * - Translate governance bridge state
 * - Prepare runtime layer signal
 *
 * Boundary:
 * - Translation only
 * - No healing execution
 * - No governance override
 * - No mutation
 */


import type {
    RuntimeHealingExecutionGovernanceBridgeState
} from "../bridge/RuntimeHealingExecutionGovernanceBridgeState";


import type {
    RuntimeHealingRuntimeAdapterState
} from "./RuntimeHealingRuntimeAdapterState";



export class RuntimeHealingRuntimeAdapter {



    public adapt(
        bridge:
            RuntimeHealingExecutionGovernanceBridgeState
    ):
        RuntimeHealingRuntimeAdapterState {


        return {


            module:
                "RUNTIME_HEALING_RUNTIME_ADAPTER",


            status:
                this.mapStatus(
                    bridge.status
                ),


            reason:
                this.mapReason(
                    bridge.status
                ),


            evidenceId:
                bridge.evidenceId,


            confidence:
                bridge.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingExecutionGovernanceBridgeState["status"]
    ):
        RuntimeHealingRuntimeAdapterState["status"] {


        switch (
            status
        ) {


            case "CONNECTED":

                return "READY";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingExecutionGovernanceBridgeState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "CONNECTED":

                return (
                    "Runtime healing adapter ready."
                );


            case "WAITING_REVIEW":

                return (
                    "Runtime healing adapter waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Runtime healing adapter blocked."
                );
        }
    }
}