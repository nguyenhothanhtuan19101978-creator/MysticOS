/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Executor v1.0
 *
 * Responsibility:
 * - Translate impact execution contract
 * - Prepare impact execution context
 *
 * Boundary:
 * - Execution preparation only
 * - No real healing impact mutation
 * - No governance decision
 * - No permission escalation
 */


import type {
    RuntimeHealingImpactExecutionContractState
} from "../../execution/RuntimeHealingImpactExecutionContractState";


import type {
    RuntimeHealingImpactExecutorState
} from "./RuntimeHealingImpactExecutorState";



export class RuntimeHealingImpactExecutor {



    public prepare(
        contract:
            RuntimeHealingImpactExecutionContractState
    ):
        RuntimeHealingImpactExecutorState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_EXECUTOR",


            status:
                this.mapStatus(
                    contract.status
                ),


            reason:
                this.mapReason(
                    contract.status
                ),


            evidenceId:
                contract.evidenceId,


            confidence:
                contract.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactExecutionContractState["status"]
    ):
        RuntimeHealingImpactExecutorState["status"] {


        switch (
            status
        ) {


            case "DEFINED":

                return "READY";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactExecutionContractState["status"]
    ):
        string {


        switch (
            status
        ) {


            case "DEFINED":

                return (
                    "Healing impact executor prepared."
                );


            case "WAITING_REVIEW":

                return (
                    "Healing impact executor waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Healing impact executor blocked."
                );
        }
    }
}