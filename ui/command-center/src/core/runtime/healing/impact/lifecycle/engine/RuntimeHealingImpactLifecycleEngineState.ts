/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Engine State v1.0
 *
 * Purpose:
 * - Represent lifecycle engine state
 * - Separate lifecycle state from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No permission creation
 * - No mutation
 */


export type RuntimeHealingImpactLifecycleEngineStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactLifecycleEngineState {


    module:
        "RUNTIME_HEALING_IMPACT_LIFECYCLE_ENGINE";


    status:
        RuntimeHealingImpactLifecycleEngineStatus;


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