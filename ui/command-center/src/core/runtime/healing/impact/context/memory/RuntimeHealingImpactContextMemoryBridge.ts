/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Context Memory Bridge v1.0
 *
 * Responsibility:
 * - Translate awareness snapshot
 *   into unified memory context state
 *
 * Boundary:
 * - Memory integration only
 * - No execution
 * - No authorization
 * - No mutation
 */


import type {
    RuntimeHealingImpactAwarenessSnapshotState
} from "../../awareness/snapshot/RuntimeHealingImpactAwarenessSnapshotState";


import type {
    RuntimeHealingImpactContextMemoryBridgeState
} from "./RuntimeHealingImpactContextMemoryBridgeState";



export class RuntimeHealingImpactContextMemoryBridge {



    public store(
        snapshot:
            RuntimeHealingImpactAwarenessSnapshotState
    ):
        RuntimeHealingImpactContextMemoryBridgeState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_CONTEXT_MEMORY_BRIDGE",


            status:
                this.mapStatus(
                    snapshot.status
                ),


            reason:
                this.mapReason(
                    snapshot.status
                ),


            evidenceId:
                snapshot.evidenceId,


            confidence:
                snapshot.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactAwarenessSnapshotState["status"]
    ):
        RuntimeHealingImpactContextMemoryBridgeState["status"] {


        switch(status) {


            case "CAPTURED":

                return "STORED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactAwarenessSnapshotState["status"]
    ):
        string {


        switch(status) {


            case "CAPTURED":

                return (
                    "Runtime healing impact awareness stored in unified memory context."
                );


            case "WAITING_REVIEW":

                return (
                    "Context memory bridge waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Context memory bridge blocked."
                );
        }
    }
}