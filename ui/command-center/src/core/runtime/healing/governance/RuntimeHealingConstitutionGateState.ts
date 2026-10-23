/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Constitution Gate State v1.0
 *
 * Purpose:
 * - Represent Constitution boundary evaluation
 *
 * Boundary:
 * - Read only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingConstitutionGateStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingConstitutionGateState {


    module:
        "RUNTIME_HEALING_CONSTITUTION_GATE";


    status:
        RuntimeHealingConstitutionGateStatus;


    reason:
        string;


    readonly:
        true;


    createdAt:
        number;

}