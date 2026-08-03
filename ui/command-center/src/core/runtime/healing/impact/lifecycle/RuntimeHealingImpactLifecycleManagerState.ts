/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Manager State v1.0
 *
 * Purpose:
 * - Represent impact lifecycle coordination state
 * - Separate lifecycle state from real impact execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingImpactLifecycleManagerStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactLifecycleManagerState {


    module:
        "RUNTIME_HEALING_IMPACT_LIFECYCLE_MANAGER";


    status:
        RuntimeHealingImpactLifecycleManagerStatus;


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