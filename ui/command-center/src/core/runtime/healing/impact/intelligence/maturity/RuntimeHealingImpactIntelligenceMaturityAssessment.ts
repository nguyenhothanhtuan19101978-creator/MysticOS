/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Intelligence Maturity Assessment v1.0
 *
 * Responsibility:
 * - Translate adaptive wisdom state
 *   into intelligence maturity observation
 *
 * Boundary:
 * - Assessment only
 * - No execution
 * - No decision
 * - No mutation
 */


import type {
    RuntimeHealingImpactAdaptiveWisdomLayerState
} from "../wisdom/RuntimeHealingImpactAdaptiveWisdomLayerState";


import type {
    RuntimeHealingImpactIntelligenceMaturityAssessmentState
} from "./RuntimeHealingImpactIntelligenceMaturityAssessmentState";



export class RuntimeHealingImpactIntelligenceMaturityAssessment {



    public assess(
        wisdom:
            RuntimeHealingImpactAdaptiveWisdomLayerState
    ):
        RuntimeHealingImpactIntelligenceMaturityAssessmentState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_INTELLIGENCE_MATURITY_ASSESSMENT",


            status:
                this.mapStatus(
                    wisdom.status
                ),


            reason:
                this.mapReason(
                    wisdom.status
                ),


            evidenceId:
                wisdom.evidenceId,


            confidence:
                wisdom.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactAdaptiveWisdomLayerState["status"]
    ):
        RuntimeHealingImpactIntelligenceMaturityAssessmentState["status"] {


        switch(status) {


            case "MATURING":

                return "EVOLVING";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactAdaptiveWisdomLayerState["status"]
    ):
        string {


        switch(status) {


            case "MATURING":

                return (
                    "Adaptive wisdom maturity evolving into intelligence capability."
                );


            case "WAITING_REVIEW":

                return (
                    "Intelligence maturity assessment waiting for review."
                );


            case "BLOCKED":

                return (
                    "Intelligence maturity assessment blocked."
                );
        }
    }
}