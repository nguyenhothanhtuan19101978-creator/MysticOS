/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Controlled Executor State v1.0
 *
 * Purpose:
 * - Represent controlled execution boundary state
 * - Separate execution preparation from execution
 *
 * Boundary:
 * - Read only
 * - No execution without authorization
 * - No permission creation
 * - No mutation
 */


export type RuntimeHealingImpactControlledExecutorStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactControlledExecutorState {


    module:
        "RUNTIME_HEALING_IMPACT_CONTROLLED_EXECUTOR";


    status:
        RuntimeHealingImpactControlledExecutorStatus;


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