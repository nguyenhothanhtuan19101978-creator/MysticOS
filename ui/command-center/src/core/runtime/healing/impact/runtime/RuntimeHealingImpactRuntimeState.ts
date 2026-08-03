/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Runtime State v1.0
 *
 * Purpose:
 * - Represent healing impact runtime readiness
 * - Separate impact context from real runtime mutation
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingImpactRuntimeStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactRuntimeState {


    module:
        "RUNTIME_HEALING_IMPACT_RUNTIME";


    status:
        RuntimeHealingImpactRuntimeStatus;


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