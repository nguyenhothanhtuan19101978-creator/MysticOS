/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Strategic Awareness Memory v1.0
 *
 * Responsibility:
 * - Translate founder perception state
 *   into strategic awareness continuity memory
 *
 * Boundary:
 * - Memory continuity only
 * - No execution
 * - No decision
 * - No mutation
 */


import type {
    RuntimeHealingImpactFounderPerceptionSurfaceState
} from "../../founder/perception/RuntimeHealingImpactFounderPerceptionSurfaceState";


import type {
    RuntimeHealingImpactStrategicAwarenessMemoryState
} from "./RuntimeHealingImpactStrategicAwarenessMemoryState";



export class RuntimeHealingImpactStrategicAwarenessMemory {



    public preserve(
        founder:
            RuntimeHealingImpactFounderPerceptionSurfaceState
    ):
        RuntimeHealingImpactStrategicAwarenessMemoryState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_STRATEGIC_AWARENESS_MEMORY",


            status:
                this.mapStatus(
                    founder.status
                ),


            reason:
                this.mapReason(
                    founder.status
                ),


            evidenceId:
                founder.evidenceId,


            confidence:
                founder.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactFounderPerceptionSurfaceState["status"]
    ):
        RuntimeHealingImpactStrategicAwarenessMemoryState["status"] {


        switch(status) {


            case "OBSERVED":

                return "PRESERVED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactFounderPerceptionSurfaceState["status"]
    ):
        string {


        switch(status) {


            case "OBSERVED":

                return (
                    "Founder perception preserved in strategic awareness memory."
                );


            case "WAITING_REVIEW":

                return (
                    "Strategic awareness memory waiting for review."
                );


            case "BLOCKED":

                return (
                    "Strategic awareness memory blocked."
                );
        }
    }
}