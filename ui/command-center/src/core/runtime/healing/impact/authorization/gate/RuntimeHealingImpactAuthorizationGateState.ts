/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Authorization Gate State v1.0
 *
 * Purpose:
 * - Represent authorization gate state
 * - Separate authorization decision from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No permission creation
 * - No mutation
 */


export type RuntimeHealingImpactAuthorizationGateStatus =
    | "AUTHORIZED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactAuthorizationGateState {


    module:
        "RUNTIME_HEALING_IMPACT_AUTHORIZATION_GATE";


    status:
        RuntimeHealingImpactAuthorizationGateStatus;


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