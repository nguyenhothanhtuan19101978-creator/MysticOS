/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Runtime Adapter State v1.0
 *
 * Purpose:
 * - Represent runtime adapter readiness
 * - Connect governance-controlled flow to runtime layer
 *
 * Boundary:
 * - Read only
 * - No direct healing execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingRuntimeAdapterStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingRuntimeAdapterState {


    module:
        "RUNTIME_HEALING_RUNTIME_ADAPTER";


    status:
        RuntimeHealingRuntimeAdapterStatus;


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