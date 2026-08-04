/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Intelligence Continuum Awareness Layer v1.0
 *
 * Responsibility:
 * - Translate intelligence continuum insight
 *   into awareness continuity observation
 *
 * Boundary:
 * - Awareness observation only
 * - No authority
 * - No execution
 * - No mutation
 */


import type {
    RuntimeHealingImpactIntelligenceContinuumInsightLayerState
} from "../insight/RuntimeHealingImpactIntelligenceContinuumInsightLayerState";


import type {
    RuntimeHealingImpactIntelligenceContinuumAwarenessLayerState
} from "./RuntimeHealingImpactIntelligenceContinuumAwarenessLayerState";



export class RuntimeHealingImpactIntelligenceContinuumAwarenessLayer {



    public observe(
        insight:
            RuntimeHealingImpactIntelligenceContinuumInsightLayerState
    ):
        RuntimeHealingImpactIntelligenceContinuumAwarenessLayerState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_INTELLIGENCE_CONTINUUM_AWARENESS_LAYER",


            status:
                this.mapStatus(
                    insight.status
                ),


            reason:
                this.mapReason(
                    insight.status
                ),


            evidenceId:
                insight.evidenceId,


            confidence:
                insight.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactIntelligenceContinuumInsightLayerState["status"]
    ):
        RuntimeHealingImpactIntelligenceContinuumAwarenessLayerState["status"] {


        switch(status) {


            case "INSIGHT_FORMING":

                return "AWARENESS_FORMING";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactIntelligenceContinuumInsightLayerState["status"]
    ):
        string {


        switch(status) {


            case "INSIGHT_FORMING":

                return (
                    "Intelligence continuum insight forming awareness continuity."
                );


            case "WAITING_REVIEW":

                return (
                    "Intelligence continuum awareness waiting for review."
                );


            case "BLOCKED":

                return (
                    "Intelligence continuum awareness layer blocked."
                );
        }
    }
}