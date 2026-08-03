/**
 * MysticOS Runtime Healing Governance
 *
 * Runtime Healing Governance Decision Adapter v1.0
 *
 * Responsibility:
 * - Convert Constitution Guard Result
 * - Produce Governance Decision State
 *
 * Boundary:
 * - Translation only
 * - Read only
 * - No execution
 * - No authority
 * - No mutation
 */


import type {
    RuntimeConstitutionDecisionGuardState
} from "../constitution/RuntimeConstitutionDecisionGuardState";


import type {
    RuntimeHealingGovernanceDecisionState
} from "./RuntimeHealingGovernanceDecisionState";



export class RuntimeHealingGovernanceDecisionAdapter {



    public adapt(
        guardState:
            RuntimeConstitutionDecisionGuardState
    ):
        RuntimeHealingGovernanceDecisionState {


        return {


            module:
                "RUNTIME_HEALING_GOVERNANCE_DECISION",


            status:
                this.mapStatus(
                    guardState.status
                ),


            reason:
                guardState.reason,


            evidenceId:
                guardState.evidenceId,


            confidence:
                guardState.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeConstitutionDecisionGuardState["status"]
    ):
        RuntimeHealingGovernanceDecisionState["status"] {


        switch (
            status
        ) {


            case "ALLOWED":

                return "APPROVED";


            case "REVIEW_REQUIRED":

                return "REVIEW_REQUIRED";


            case "BLOCKED":

                return "BLOCKED";
        }
    }
}