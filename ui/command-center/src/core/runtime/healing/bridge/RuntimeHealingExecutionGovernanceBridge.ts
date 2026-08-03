/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Execution Governance Bridge v1.0
 *
 * Responsibility:
 * - Translate orchestrator state
 * - Prepare runtime bridge signal
 *
 * Boundary:
 * - Connection only
 * - No healing execution
 * - No governance override
 * - No mutation
 */


import type {
    RuntimeHealingExecutionOrchestratorState
} from "../orchestration/RuntimeHealingExecutionOrchestratorState";


import type {
    RuntimeHealingExecutionGovernanceBridgeState
} from "./RuntimeHealingExecutionGovernanceBridgeState";



export class RuntimeHealingExecutionGovernanceBridge {



    public connect(
        orchestrator:
            RuntimeHealingExecutionOrchestratorState
    ):
        RuntimeHealingExecutionGovernanceBridgeState {


        return {


            module:
                "RUNTIME_HEALING_EXECUTION_GOVERNANCE_BRIDGE",


            status:
                this.mapStatus(
                    orchestrator.status
                ),


            reason:
                this.mapReason(
                    orchestrator.status
                ),


            evidenceId:
                orchestrator.evidenceId,


            confidence:
                orchestrator.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingExecutionOrchestratorState["status"]
    ):
        RuntimeHealingExecutionGovernanceBridgeState["status"] {


        switch (
            status
        ) {


            case "READY":

                return "CONNECTED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingExecutionOrchestratorState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "READY":

                return (
                    "Execution governance bridge connected."
                );


            case "WAITING_REVIEW":

                return (
                    "Bridge connected but waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Bridge blocked by governance boundary."
                );
        }
    }
}