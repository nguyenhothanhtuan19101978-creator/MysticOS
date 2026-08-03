/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Execution Boundary v1.0
 *
 * Responsibility:
 * - Translate governance decision
 * - Determine execution boundary state
 *
 * Boundary:
 * - Permission check only
 * - No execution
 * - No mutation
 * - No authority
 */


import type {
    RuntimeHealingGovernanceDecisionState
} from "../governance/RuntimeHealingGovernanceDecisionState";


import type {
    RuntimeHealingExecutionBoundaryState
} from "./RuntimeHealingExecutionBoundaryState";



export class RuntimeHealingExecutionBoundary {



    public check(
        decision:
            RuntimeHealingGovernanceDecisionState
    ):
        RuntimeHealingExecutionBoundaryState {


        return {


            module:
                "RUNTIME_HEALING_EXECUTION_BOUNDARY",


            status:
                this.mapStatus(
                    decision.status
                ),


            reason:
                this.mapReason(
                    decision.status
                ),


            evidenceId:
                decision.evidenceId,


            confidence:
                decision.confidence,


            readonly:
                true,


            checkedAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingGovernanceDecisionState["status"]
    ):
        RuntimeHealingExecutionBoundaryState["status"] {


        switch (
            status
        ) {


            case "APPROVED":

                return "PERMITTED";


            case "REVIEW_REQUIRED":

                return "REVIEW_REQUIRED";


            case "BLOCKED":

                return "DENIED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingGovernanceDecisionState["status"]
    ): string {


        switch (
            status
        ) {


            case "APPROVED":

                return (
                    "Governance decision permits healing execution."
                );


            case "REVIEW_REQUIRED":

                return (
                    "Governance review required before execution."
                );


            case "BLOCKED":

                return (
                    "Execution denied by governance boundary."
                );
        }
    }
}