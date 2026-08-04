/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Future Adaptation Awareness v1.0
 *
 * Responsibility:
 * - Translate evolution insight state
 *   into long horizon adaptation awareness
 *
 * Boundary:
 * - Awareness observation only
 * - No execution
 * - No planning authority
 * - No mutation
 */


import type {
    RuntimeHealingImpactEvolutionInsightLayerState
} from "../evolution/RuntimeHealingImpactEvolutionInsightLayerState";


import type {
    RuntimeHealingImpactFutureAdaptationAwarenessState
} from "./RuntimeHealingImpactFutureAdaptationAwarenessState";



export class RuntimeHealingImpactFutureAdaptationAwareness {



    public observe(
        evolution:
            RuntimeHealingImpactEvolutionInsightLayerState
    ):
        RuntimeHealingImpactFutureAdaptationAwarenessState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_FUTURE_ADAPTATION_AWARENESS",


            status:
                this.mapStatus(
                    evolution.status
                ),


            reason:
                this.mapReason(
                    evolution.status
                ),


            evidenceId:
                evolution.evidenceId,


            confidence:
                evolution.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactEvolutionInsightLayerState["status"]
    ):
        RuntimeHealingImpactFutureAdaptationAwarenessState["status"] {


        switch(status) {


            case "EMERGING":

                return "FORMING";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactEvolutionInsightLayerState["status"]
    ):
        string {


        switch(status) {


            case "EMERGING":

                return (
                    "Evolution insight forming future adaptation awareness."
                );


            case "WAITING_REVIEW":

                return (
                    "Future adaptation awareness waiting for review."
                );


            case "BLOCKED":

                return (
                    "Future adaptation awareness blocked."
                );
        }
    }
}