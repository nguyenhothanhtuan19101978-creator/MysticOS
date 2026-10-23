/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Controlled Impact Executor State v1.0
 *
 * Purpose:
 * - Represent controlled executor preparation state
 * - Separate preparation from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No permission creation
 * - No mutation
 */


export type RuntimeHealingControlledImpactExecutorStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingControlledImpactExecutorState {


    module:
        "RUNTIME_HEALING_CONTROLLED_IMPACT_EXECUTOR";


    status:
        RuntimeHealingControlledImpactExecutorStatus;


    reason:
        string;


    evidenceId:
        string | null;


    confidence:
        number;


    readonly:
        true;


    createdAt:
        number;
}