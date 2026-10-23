/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Intelligence Adapter v1.0
 *
 * Responsibility:
 * - Translate evidence state into intelligence observation
 * - Bridge runtime healing evidence with constitution intelligence
 *
 * Boundary:
 * - Interpretation only
 * - No execution
 * - No authorization
 * - No mutation
 */


import type {
    RuntimeHealingImpactEvidencePublisherState
} from "../../evidence/publisher/RuntimeHealingImpactEvidencePublisherState";


import type {
    RuntimeHealingImpactIntelligenceAdapterState
} from "./RuntimeHealingImpactIntelligenceAdapterState";



export class RuntimeHealingImpactIntelligenceAdapter {



    public analyze(
        evidence:
            RuntimeHealingImpactEvidencePublisherState
    ):
        RuntimeHealingImpactIntelligenceAdapterState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_INTELLIGENCE_ADAPTER",


            status:
                this.mapStatus(
                    evidence.status
                ),


            reason:
                this.mapReason(
                    evidence.status
                ),


            evidenceId:
                evidence.evidenceId,


            confidence:
                evidence.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactEvidencePublisherState["status"]
    ):
        RuntimeHealingImpactIntelligenceAdapterState["status"] {


        switch(status) {


            case "PUBLISHED":

                return "ANALYZED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactEvidencePublisherState["status"]
    ):
        string {


        switch(status) {


            case "PUBLISHED":

                return (
                    "Impact evidence analyzed by intelligence adapter."
                );


            case "WAITING_REVIEW":

                return (
                    "Impact evidence analysis waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Impact evidence analysis blocked."
                );
        }
    }
}