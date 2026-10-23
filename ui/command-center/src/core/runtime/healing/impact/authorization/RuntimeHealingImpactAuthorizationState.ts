/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Authorization State v1.0
 *
 * Purpose:
 * - Represent impact authorization state
 * - Separate permission from execution
 *
 * Boundary:
 * - Read only
 * - No approval authority
 * - No impact execution
 * - No mutation
 */


export type RuntimeHealingImpactAuthorizationStatus =
    | "AUTHORIZED"
    | "WAITING_REVIEW"
    | "DENIED";



export interface RuntimeHealingImpactAuthorizationState {


    module:
        "RUNTIME_HEALING_IMPACT_AUTHORIZATION";


    status:
        RuntimeHealingImpactAuthorizationStatus;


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
