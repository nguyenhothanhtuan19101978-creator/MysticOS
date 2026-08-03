/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Engine State v1.0
 *
 * Purpose:
 * - Represent lifecycle engine coordination state
 * - Separate lifecycle reasoning from impact execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No governance authority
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
