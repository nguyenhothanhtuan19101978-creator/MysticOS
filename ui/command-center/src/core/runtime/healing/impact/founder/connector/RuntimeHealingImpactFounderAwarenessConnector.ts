/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Founder Awareness Connector v1.0
 *
 * Responsibility:
 * - Translate Constitution surface state
 *   into Founder awareness observation
 *
 * Boundary:
 * - Awareness only
 * - No execution
 * - No authorization
 * - No mutation
 */


import type {
    RuntimeHealingImpactConstitutionSurfaceBridgeState
} from "../../constitution/bridge/RuntimeHealingImpactConstitutionSurfaceBridgeState";


import type {
    RuntimeHealingImpactFounderAwarenessConnectorState
} from "./RuntimeHealingImpactFounderAwarenessConnectorState";



export class RuntimeHealingImpactFounderAwarenessConnector {



    public connect(
        surface:
            RuntimeHealingImpactConstitutionSurfaceBridgeState
    ):
        RuntimeHealingImpactFounderAwarenessConnectorState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_FOUNDER_AWARENESS_CONNECTOR",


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
            RuntimeHealingImpactConstitutionSurfaceBridgeState["status"]
    ):
        RuntimeHealingImpactFounderAwarenessConnectorState["status"] {


        switch(status) {


            case "CONNECTED":

                return "CONNECTED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactConstitutionSurfaceBridgeState["status"]
    ):
        string {


        switch(status) {


            case "CONNECTED":

                return (
                    "Runtime healing impact awareness connected to Founder perception surface."
                );


            case "WAITING_REVIEW":

                return (
                    "Founder awareness connection waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Founder awareness connection blocked."
                );
        }
    }
}