/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Bridge State v1.0
 *
 * Purpose:
 * - Represent lifecycle bridge state
 * - Connect execution pipeline with lifecycle engine
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No permission creation
 * - No mutation
 */


export type RuntimeHealingImpactLifecycleBridgeStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactLifecycleBridgeState {


    module:
        "RUNTIME_HEALING_IMPACT_LIFECYCLE_BRIDGE";


    status:
        RuntimeHealingImpactLifecycleBridgeStatus;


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