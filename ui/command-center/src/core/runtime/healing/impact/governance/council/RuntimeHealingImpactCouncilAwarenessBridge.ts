/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Council Awareness Bridge v1.0
 *
 * Responsibility:
 * - Translate governance insight state
 *   into council awareness relay state
 *
 * Boundary:
 * - Awareness relay only
 * - No decision
 * - No approval
 * - No mutation
 */


import type {
    RuntimeHealingImpactGovernanceInsightSurfaceState
} from "../insight/RuntimeHealingImpactGovernanceInsightSurfaceState";


import type {
    RuntimeHealingImpactCouncilAwarenessBridgeState
} from "./RuntimeHealingImpactCouncilAwarenessBridgeState";



export class RuntimeHealingImpactCouncilAwarenessBridge {



    public relay(
        insight:
            RuntimeHealingImpactGovernanceInsightSurfaceState
    ):
        RuntimeHealingImpactCouncilAwarenessBridgeState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_COUNCIL_AWARENESS_BRIDGE",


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
            RuntimeHealingImpactGovernanceInsightSurfaceState["status"]
    ):
        RuntimeHealingImpactCouncilAwarenessBridgeState["status"] {


        switch(status) {


            case "AVAILABLE":

                return "RELAYED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactGovernanceInsightSurfaceState["status"]
    ):
        string {


        switch(status) {


            case "AVAILABLE":

                return (
                    "Governance insight relayed to council awareness layer."
                );


            case "WAITING_REVIEW":

                return (
                    "Council awareness relay waiting for review."
                );


            case "BLOCKED":

                return (
                    "Council awareness relay blocked."
                );
        }
    }
}