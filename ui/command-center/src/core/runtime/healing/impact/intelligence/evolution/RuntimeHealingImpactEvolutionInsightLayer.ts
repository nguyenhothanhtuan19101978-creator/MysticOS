/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Evolution Insight Layer v1.0
 *
 * Responsibility:
 * - Translate intelligence maturity assessment
 *   into future evolution awareness insight
 *
 * Boundary:
 * - Insight observation only
 * - No execution
 * - No decision
 * - No mutation
 */


import type {
    RuntimeHealingImpactIntelligenceMaturityAssessmentState
} from "../maturity/RuntimeHealingImpactIntelligenceMaturityAssessmentState";


import type {
    RuntimeHealingImpactEvolutionInsightLayerState
} from "./RuntimeHealingImpactEvolutionInsightLayerState";



export class RuntimeHealingImpactEvolutionInsightLayer {



    public observe(
        maturity:
            RuntimeHealingImpactIntelligenceMaturityAssessmentState
    ):
        RuntimeHealingImpactEvolutionInsightLayerState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_EVOLUTION_INSIGHT_LAYER",


            status:
                this.mapStatus(
                    maturity.status
                ),


            reason:
                this.mapReason(
                    maturity.status
                ),


            evidenceId:
                maturity.evidenceId,


            confidence:
                maturity.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactIntelligenceMaturityAssessmentState["status"]
    ):
        RuntimeHealingImpactEvolutionInsightLayerState["status"] {


        switch(status) {


            case "EVOLVING":

                return "EMERGING";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactIntelligenceMaturityAssessmentState["status"]
    ):
        string {


        switch(status) {


            case "EVOLVING":

                return (
                    "Intelligence maturity evolving into future adaptation insight."
                );


            case "WAITING_REVIEW":

                return (
                    "Evolution insight waiting for review."
                );


            case "BLOCKED":

                return (
                    "Evolution insight layer blocked."
                );
        }
    }
}