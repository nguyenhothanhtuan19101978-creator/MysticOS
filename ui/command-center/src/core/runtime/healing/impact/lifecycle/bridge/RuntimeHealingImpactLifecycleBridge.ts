/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Bridge v1.0
 *
 * Responsibility:
 * - Translate execution pipeline state
 * - Bridge execution flow into lifecycle boundary
 *
 * Boundary:
 * - Connector only
 * - No impact execution
 * - No permission escalation
 * - No mutation
 */


import type {
    RuntimeHealingImpactExecutionPipelineState
} from "../../execution/pipeline/RuntimeHealingImpactExecutionPipelineState";


import type {
    RuntimeHealingImpactLifecycleBridgeState
} from "./RuntimeHealingImpactLifecycleBridgeState";



export class RuntimeHealingImpactLifecycleBridge {



    public bridge(
        pipeline:
            RuntimeHealingImpactExecutionPipelineState
    ):
        RuntimeHealingImpactLifecycleBridgeState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_LIFECYCLE_BRIDGE",


            status:
                this.mapStatus(
                    pipeline.status
                ),


            reason:
                this.mapReason(
                    pipeline.status
                ),


            evidenceId:
                pipeline.evidenceId,


            confidence:
                pipeline.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactExecutionPipelineState["status"]
    ):
        RuntimeHealingImpactLifecycleBridgeState["status"] {


        switch(status) {


            case "READY":

                return "READY";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactExecutionPipelineState["status"]
    ):
        string {


        switch(status) {


            case "READY":

                return (
                    "Impact lifecycle bridge ready."
                );


            case "WAITING_REVIEW":

                return (
                    "Impact lifecycle bridge waiting for governance approval."
                );


            case "BLOCKED":

                return (
                    "Impact lifecycle bridge blocked."
                );
        }
    }
}