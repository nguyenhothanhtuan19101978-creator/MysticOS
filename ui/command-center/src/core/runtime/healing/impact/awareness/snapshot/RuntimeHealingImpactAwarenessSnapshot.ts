/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Awareness Snapshot v1.0
 *
 * Responsibility:
 * - Capture Command Center observation state
 * - Preserve Founder awareness context
 *
 * Boundary:
 * - Memory observation only
 * - No execution
 * - No authorization
 * - No mutation
 */


import type {
    RuntimeHealingImpactCommandCenterSurfaceAdapterState
} from "../../command-center/adapter/RuntimeHealingImpactCommandCenterSurfaceAdapterState";


import type {
    RuntimeHealingImpactAwarenessSnapshotState
} from "./RuntimeHealingImpactAwarenessSnapshotState";



export class RuntimeHealingImpactAwarenessSnapshot {



    public capture(
        surface:
            RuntimeHealingImpactCommandCenterSurfaceAdapterState
    ):
        RuntimeHealingImpactAwarenessSnapshotState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_AWARENESS_SNAPSHOT",


            status:
                this.mapStatus(
                    surface.status
                ),


            reason:
                this.mapReason(
                    surface.status
                ),


            evidenceId:
                surface.evidenceId,


            confidence:
                surface.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactCommandCenterSurfaceAdapterState["status"]
    ):
        RuntimeHealingImpactAwarenessSnapshotState["status"] {


        switch(status) {


            case "VISIBLE":

                return "CAPTURED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactCommandCenterSurfaceAdapterState["status"]
    ):
        string {


        switch(status) {


            case "VISIBLE":

                return (
                    "Runtime healing impact awareness snapshot captured."
                );


            case "WAITING_REVIEW":

                return (
                    "Awareness snapshot waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Awareness snapshot blocked."
                );
        }
    }
}