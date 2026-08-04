/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Context Memory Bridge State v1.0
 *
 * Purpose:
 * - Represent memory bridge state
 * - Connect awareness snapshot with unified memory domain
 *
 * Boundary:
 * - Read only
 * - Memory integration only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactContextMemoryBridgeStatus =
    | "STORED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactContextMemoryBridgeState {


    module:
        "RUNTIME_HEALING_IMPACT_CONTEXT_MEMORY_BRIDGE";


    status:
        RuntimeHealingImpactContextMemoryBridgeStatus;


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