/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Execution Permission State v1.0
 *
 * Purpose:
 * - Represent final execution permission boundary
 * - Separate permission from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No authorization creation
 * - No mutation
 */


export type RuntimeHealingImpactExecutionPermissionStatus =
    | "PERMITTED"
    | "WAITING_REVIEW"
    | "DENIED";



export interface RuntimeHealingImpactExecutionPermissionState {


    module:
        "RUNTIME_HEALING_IMPACT_EXECUTION_PERMISSION";


    status:
        RuntimeHealingImpactExecutionPermissionStatus;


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
