/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Civilization Intelligence Layer v1.0
 *
 * Responsibility:
 * - Translate strategic evolution awareness
 *   into civilization intelligence awareness
 *
 * Boundary:
 * - Awareness observation only
 * - No civilization decision
 * - No execution
 * - No mutation
 */


import type {
    RuntimeHealingImpactStrategicEvolutionAwarenessLayerState
} from "../strategy/RuntimeHealingImpactStrategicEvolutionAwarenessLayerState";


import type {
    RuntimeHealingImpactCivilizationIntelligenceLayerState
} from "./RuntimeHealingImpactCivilizationIntelligenceLayerState";



export class RuntimeHealingImpactCivilizationIntelligenceLayer {



    public observe(
        strategic:
            RuntimeHealingImpactStrategicEvolutionAwarenessLayerState
    ):
        RuntimeHealingImpactCivilizationIntelligenceLayerState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_CIVILIZATION_INTELLIGENCE_LAYER",


            status:
                this.mapStatus(
                    strategic.status
                ),


            reason:
                this.mapReason(
                    strategic.status
                ),


            evidenceId:
                strategic.evidenceId,


            confidence:
                strategic.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactStrategicEvolutionAwarenessLayerState["status"]
    ):
        RuntimeHealingImpactCivilizationIntelligenceLayerState["status"] {


        switch(status) {


            case "STRATEGIC_AWARENESS_FORMING":

                return "CIVILIZATION_AWARENESS_FORMING";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactStrategicEvolutionAwarenessLayerState["status"]
    ):
        string {


        switch(status) {


            case "STRATEGIC_AWARENESS_FORMING":

                return (
                    "Strategic evolution awareness forming civilization intelligence continuity."
                );


            case "WAITING_REVIEW":

                return (
                    "Civilization intelligence awareness waiting for review."
                );


            case "BLOCKED":

                return (
                    "Civilization intelligence layer blocked."
                );
        }
    }
}