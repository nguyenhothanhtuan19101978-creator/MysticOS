/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Runtime State v1.0
 *
 * Purpose:
 * - Represent lifecycle runtime coordination state
 * - Separate runtime lifecycle from actual impact execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingImpactLifecycleRuntimeStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactLifecycleRuntimeState {


    module:
        "RUNTIME_HEALING_IMPACT_LIFECYCLE_RUNTIME";


    status:
        RuntimeHealingImpactLifecycleRuntimeStatus;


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