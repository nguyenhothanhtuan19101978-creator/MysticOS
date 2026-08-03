/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Controller State v1.0
 *
 * Purpose:
 * - Represent impact lifecycle control state
 * - Separate coordination from impact execution
 *
 * Boundary:
 * - Read only
 * - No direct impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingImpactControllerStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactControllerState {


    module:
        "RUNTIME_HEALING_IMPACT_CONTROLLER";


    status:
        RuntimeHealingImpactControllerStatus;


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