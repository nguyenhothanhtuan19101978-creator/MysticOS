/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Controller State v1.0
 *
 * Purpose:
 * - Represent lifecycle controller state
 * - Separate lifecycle coordination from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No permission creation
 * - No mutation
 */


export type RuntimeHealingImpactLifecycleControllerStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactLifecycleControllerState {


    module:
        "RUNTIME_HEALING_IMPACT_LIFECYCLE_CONTROLLER";


    status:
        RuntimeHealingImpactLifecycleControllerStatus;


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