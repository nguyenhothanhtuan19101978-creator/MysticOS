/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Observer State v1.0
 *
 * Purpose:
 * - Represent lifecycle observation state
 * - Expose evidence for intelligence surfaces
 *
 * Boundary:
 * - Read only
 * - Observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactLifecycleObserverStatus =
    | "OBSERVED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactLifecycleObserverState {


    module:
        "RUNTIME_HEALING_IMPACT_LIFECYCLE_OBSERVER";


    status:
        RuntimeHealingImpactLifecycleObserverStatus;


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