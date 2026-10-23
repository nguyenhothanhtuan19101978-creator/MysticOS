/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Command Center Surface Adapter v1.0
 *
 * Responsibility:
 * - Translate Founder awareness state
 *   into Command Center observation state
 *
 * Boundary:
 * - UI observation only
 * - No execution
 * - No authorization
 * - No mutation
 */


import type {
    RuntimeHealingImpactFounderAwarenessConnectorState
} from "../../founder/connector/RuntimeHealingImpactFounderAwarenessConnectorState";


import type {
    RuntimeHealingImpactCommandCenterSurfaceAdapterState
} from "./RuntimeHealingImpactCommandCenterSurfaceAdapterState";



export class RuntimeHealingImpactCommandCenterSurfaceAdapter {



    public adapt(
        awareness:
            RuntimeHealingImpactFounderAwarenessConnectorState
    ):
        RuntimeHealingImpactCommandCenterSurfaceAdapterState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_COMMAND_CENTER_SURFACE_ADAPTER",


            status:
                this.mapStatus(
                    awareness.status
                ),


            reason:
                this.mapReason(
                    awareness.status
                ),


            evidenceId:
                awareness.evidenceId,


            confidence:
                awareness.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactFounderAwarenessConnectorState["status"]
    ):
        RuntimeHealingImpactCommandCenterSurfaceAdapterState["status"] {


        switch(status) {


            case "CONNECTED":

                return "VISIBLE";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactFounderAwarenessConnectorState["status"]
    ):
        string {


        switch(status) {


            case "CONNECTED":

                return (
                    "Runtime healing impact observation visible on Command Center surface."
                );


            case "WAITING_REVIEW":

                return (
                    "Command Center surface waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Command Center surface blocked."
                );
        }
    }
}