/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Intelligence Recall Layer v1.0
 *
 * Responsibility:
 * - Translate context memory state
 *   into intelligence recall state
 *
 * Boundary:
 * - Interpretation only
 * - No execution
 * - No authorization
 * - No mutation
 */


import type {
    RuntimeHealingImpactContextMemoryBridgeState
} from "../../context/memory/RuntimeHealingImpactContextMemoryBridgeState";


import type {
    RuntimeHealingImpactIntelligenceRecallLayerState
} from "./RuntimeHealingImpactIntelligenceRecallLayerState";



export class RuntimeHealingImpactIntelligenceRecallLayer {



    public recall(
        memory:
            RuntimeHealingImpactContextMemoryBridgeState
    ):
        RuntimeHealingImpactIntelligenceRecallLayerState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_INTELLIGENCE_RECALL_LAYER",


            status:
                this.mapStatus(
                    memory.status
                ),


            reason:
                this.mapReason(
                    memory.status
                ),


            evidenceId:
                memory.evidenceId,


            confidence:
                memory.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactContextMemoryBridgeState["status"]
    ):
        RuntimeHealingImpactIntelligenceRecallLayerState["status"] {


        switch(status) {


            case "STORED":

                return "RECALLED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactContextMemoryBridgeState["status"]
    ):
        string {


        switch(status) {


            case "STORED":

                return (
                    "Runtime healing impact context recalled for intelligence analysis."
                );


            case "WAITING_REVIEW":

                return (
                    "Intelligence recall waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Intelligence recall blocked."
                );
        }
    }
}