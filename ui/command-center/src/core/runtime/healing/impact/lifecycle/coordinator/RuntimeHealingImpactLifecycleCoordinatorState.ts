/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Coordinator State v1.0
 *
 * Purpose:
 * - Represent lifecycle coordination state
 * - Separate coordination from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingImpactLifecycleCoordinatorStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactLifecycleCoordinatorState {


    module:
        "RUNTIME_HEALING_IMPACT_LIFECYCLE_COORDINATOR";


    status:
        RuntimeHealingImpactLifecycleCoordinatorStatus;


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