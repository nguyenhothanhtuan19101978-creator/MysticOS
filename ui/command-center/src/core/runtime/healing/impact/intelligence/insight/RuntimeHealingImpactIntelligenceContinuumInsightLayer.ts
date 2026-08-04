/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Intelligence Continuum Insight Layer v1.0
 *
 * Responsibility:
 * - Translate intelligence continuum reflection
 *   into insight awareness
 *
 * Boundary:
 * - Insight observation only
 * - No authority
 * - No execution
 * - No mutation
 */


import type {
    RuntimeHealingImpactIntelligenceContinuumReflectionLayerState
} from "../reflection/RuntimeHealingImpactIntelligenceContinuumReflectionLayerState";


import type {
    RuntimeHealingImpactIntelligenceContinuumInsightLayerState
} from "./RuntimeHealingImpactIntelligenceContinuumInsightLayerState";



export class RuntimeHealingImpactIntelligenceContinuumInsightLayer {



    public observe(
        reflection:
            RuntimeHealingImpactIntelligenceContinuumReflectionLayerState
    ):
        RuntimeHealingImpactIntelligenceContinuumInsightLayerState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_INTELLIGENCE_CONTINUUM_INSIGHT_LAYER",


            status:
                this.mapStatus(
                    reflection.status
                ),


            reason:
                this.mapReason(
                    reflection.status
                ),


            evidenceId:
                reflection.evidenceId,


            confidence:
                reflection.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactIntelligenceContinuumReflectionLayerState["status"]
    ):
        RuntimeHealingImpactIntelligenceContinuumInsightLayerState["status"] {


        switch(status) {


            case "REFLECTION_FORMING":

                return "INSIGHT_FORMING";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactIntelligenceContinuumReflectionLayerState["status"]
    ):
        string {


        switch(status) {


            case "REFLECTION_FORMING":

                return (
                    "Intelligence continuum reflection forming insight awareness."
                );


            case "WAITING_REVIEW":

                return (
                    "Intelligence continuum insight waiting for review."
                );


            case "BLOCKED":

                return (
                    "Intelligence continuum insight layer blocked."
                );
        }
    }
}