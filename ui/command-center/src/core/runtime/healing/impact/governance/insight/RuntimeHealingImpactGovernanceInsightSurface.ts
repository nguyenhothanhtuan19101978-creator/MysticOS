/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Governance Insight Surface v1.0
 *
 * Responsibility:
 * - Translate constitutional intelligence projection
 *   into governance observation surface
 *
 * Boundary:
 * - Observation only
 * - No approval
 * - No execution
 * - No mutation
 */


import type {
    RuntimeHealingImpactConstitutionIntelligenceProjectionState
} from "../../constitution/intelligence/RuntimeHealingImpactConstitutionIntelligenceProjectionState";


import type {
    RuntimeHealingImpactGovernanceInsightSurfaceState
} from "./RuntimeHealingImpactGovernanceInsightSurfaceState";



export class RuntimeHealingImpactGovernanceInsightSurface {



    public expose(
        projection:
            RuntimeHealingImpactConstitutionIntelligenceProjectionState
    ):
        RuntimeHealingImpactGovernanceInsightSurfaceState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_GOVERNANCE_INSIGHT_SURFACE",


            status:
                this.mapStatus(
                    projection.status
                ),


            reason:
                this.mapReason(
                    projection.status
                ),


            evidenceId:
                projection.evidenceId,


            confidence:
                projection.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactConstitutionIntelligenceProjectionState["status"]
    ):
        RuntimeHealingImpactGovernanceInsightSurfaceState["status"] {


        switch(status) {


            case "PROJECTED":

                return "AVAILABLE";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactConstitutionIntelligenceProjectionState["status"]
    ):
        string {


        switch(status) {


            case "PROJECTED":

                return (
                    "Governance insight surface available from constitutional intelligence projection."
                );


            case "WAITING_REVIEW":

                return (
                    "Governance insight surface waiting for review."
                );


            case "BLOCKED":

                return (
                    "Governance insight surface blocked."
                );
        }
    }
}