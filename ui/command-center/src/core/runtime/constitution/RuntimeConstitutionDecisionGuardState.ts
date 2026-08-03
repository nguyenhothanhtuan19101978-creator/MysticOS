/**
 * MysticOS Runtime Healing
 *
 * Runtime Constitution Decision Guard State v1.0
 *
 * Purpose:
 * - Represent constitutional awareness before decisions
 * - Provide readonly guard result
 *
 * Boundary:
 * - Observation only
 * - No approval authority
 * - No execution
 * - No mutation
 */


export type RuntimeConstitutionGuardStatus =
    | "ALLOWED"
    | "REVIEW_REQUIRED"
    | "BLOCKED";



export interface RuntimeConstitutionDecisionGuardState {


    module:
        "RUNTIME_CONSTITUTION_DECISION_GUARD";


    status:
        RuntimeConstitutionGuardStatus;


    reason:
        string;


    confidence:
        number;


    evidenceId:
        string | null;


    readonly:
        true;


    checkedAt:
        number;
}