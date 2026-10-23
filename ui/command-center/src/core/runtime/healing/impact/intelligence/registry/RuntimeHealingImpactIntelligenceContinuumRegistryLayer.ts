/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Intelligence Continuum Registry Layer v1.0
 *
 * Responsibility:
 * - Translate intelligence continuum closure
 *   into registry continuity awareness
 *
 * Boundary:
 * - Registry observation only
 * - No authority
 * - No execution
 * - No mutation
 */


import type {
    RuntimeHealingImpactIntelligenceContinuumClosureLayerState
} from "../closure/RuntimeHealingImpactIntelligenceContinuumClosureLayerState";


import type {
    RuntimeHealingImpactIntelligenceContinuumRegistryLayerState
} from "./RuntimeHealingImpactIntelligenceContinuumRegistryLayerState";



export class RuntimeHealingImpactIntelligenceContinuumRegistryLayer {



    public observe(
        closure:
            RuntimeHealingImpactIntelligenceContinuumClosureLayerState
    ):
        RuntimeHealingImpactIntelligenceContinuumRegistryLayerState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_INTELLIGENCE_CONTINUUM_REGISTRY_LAYER",


            status:
                this.mapStatus(
                    closure.status
                ),


            reason:
                this.mapReason(
                    closure.status
                ),


            evidenceId:
                closure.evidenceId,


            confidence:
                closure.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactIntelligenceContinuumClosureLayerState["status"]
    ):
        RuntimeHealingImpactIntelligenceContinuumRegistryLayerState["status"] {


        switch(status) {


            case "CONTINUUM_CLOSURE_FORMING":

                return "REGISTRY_FORMING";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactIntelligenceContinuumClosureLayerState["status"]
    ):
        string {


        switch(status) {


            case "CONTINUUM_CLOSURE_FORMING":

                return (
                    "Continuum closure forming intelligence registry awareness."
                );


            case "WAITING_REVIEW":

                return (
                    "Intelligence continuum registry waiting for review."
                );


            case "BLOCKED":

                return (
                    "Intelligence continuum registry layer blocked."
                );
        }
    }
}