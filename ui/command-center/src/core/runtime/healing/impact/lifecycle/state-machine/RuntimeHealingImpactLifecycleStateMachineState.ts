/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle State Machine State v1.0
 *
 * Purpose:
 * - Represent lifecycle transition state
 * - Separate state transition from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No permission creation
 * - No mutation
 */


export type RuntimeHealingImpactLifecycleStateMachineStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactLifecycleStateMachineState {


    module:
        "RUNTIME_HEALING_IMPACT_LIFECYCLE_STATE_MACHINE";


    status:
        RuntimeHealingImpactLifecycleStateMachineStatus;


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