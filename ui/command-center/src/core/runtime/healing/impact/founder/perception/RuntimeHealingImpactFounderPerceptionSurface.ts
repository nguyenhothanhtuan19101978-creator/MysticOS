/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Founder Perception Surface v1.0
 *
 * Responsibility:
 * - Translate council awareness state
 *   into founder perception observation
 *
 * Boundary:
 * - Perception only
 * - No command generation
 * - No execution
 * - No mutation
 */


import type {
    RuntimeHealingImpactCouncilAwarenessBridgeState
} from "../../governance/council/RuntimeHealingImpactCouncilAwarenessBridgeState";


import type {
    RuntimeHealingImpactFounderPerceptionSurfaceState
} from "./RuntimeHealingImpactFounderPerceptionSurfaceState";



export class RuntimeHealingImpactFounderPerceptionSurface {



    public observe(
        council:
            RuntimeHealingImpactCouncilAwarenessBridgeState
    ):
        RuntimeHealingImpactFounderPerceptionSurfaceState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_FOUNDER_PERCEPTION_SURFACE",


            status:
                this.mapStatus(
                    council.status
                ),


            reason:
                this.mapReason(
                    council.status
                ),


            evidenceId:
                council.evidenceId,


            confidence:
                council.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactCouncilAwarenessBridgeState["status"]
    ):
        RuntimeHealingImpactFounderPerceptionSurfaceState["status"] {


        switch(status) {


            case "RELAYED":

                return "OBSERVED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactCouncilAwarenessBridgeState["status"]
    ):
        string {


        switch(status) {


            case "RELAYED":

                return (
                    "Council awareness relayed to founder perception surface."
                );


            case "WAITING_REVIEW":

                return (
                    "Founder perception waiting for review."
                );


            case "BLOCKED":

                return (
                    "Founder perception blocked."
                );
        }
    }
}