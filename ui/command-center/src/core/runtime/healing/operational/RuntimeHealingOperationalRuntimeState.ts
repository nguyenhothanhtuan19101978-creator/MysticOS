/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Operational Runtime State v1.0
 *
 * Purpose:
 * - Represent operational runtime readiness
 * - Separate runtime capability from healing effect
 *
 * Boundary:
 * - Read only
 * - No healing execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingOperationalRuntimeStatus =
    | "INITIALIZED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingOperationalRuntimeState {


    module:
        "RUNTIME_HEALING_OPERATIONAL_RUNTIME";


    status:
        RuntimeHealingOperationalRuntimeStatus;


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