/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Constitution Surface Bridge v1.0
 *
 * Responsibility:
 * - Translate intelligence state into Constitution surface state
 * - Connect runtime evidence with awareness layer
 *
 * Boundary:
 * - Presentation bridge only
 * - No execution
 * - No authorization
 * - No mutation
 */


import type {
    RuntimeHealingImpactIntelligenceAdapterState
} from "../../intelligence/adapter/RuntimeHealingImpactIntelligenceAdapterState";


import type {
    RuntimeHealingImpactConstitutionSurfaceBridgeState
} from "./RuntimeHealingImpactConstitutionSurfaceBridgeState";



export class RuntimeHealingImpactConstitutionSurfaceBridge {



    public connect(
        intelligence:
            RuntimeHealingImpactIntelligenceAdapterState
    ):
        RuntimeHealingImpactConstitutionSurfaceBridgeState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_CONSTITUTION_SURFACE_BRIDGE",


            status:
                this.mapStatus(
                    intelligence.status
                ),


            reason:
                this.mapReason(
                    intelligence.status
                ),


            evidenceId:
                intelligence.evidenceId,


            confidence:
                intelligence.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactIntelligenceAdapterState["status"]
    ):
        RuntimeHealingImpactConstitutionSurfaceBridgeState["status"] {


        switch(status) {


            case "ANALYZED":

                return "CONNECTED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactIntelligenceAdapterState["status"]
    ):
        string {


        switch(status) {


            case "ANALYZED":

                return (
                    "Runtime healing impact intelligence connected to Constitution surface."
                );


            case "WAITING_REVIEW":

                return (
                    "Constitution surface bridge waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Constitution surface bridge blocked."
                );
        }
    }
}