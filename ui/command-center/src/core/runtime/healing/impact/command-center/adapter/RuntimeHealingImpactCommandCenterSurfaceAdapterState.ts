/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Command Center Surface Adapter State v1.0
 *
 * Purpose:
 * - Represent UI surface connection state
 * - Bridge Founder awareness into Command Center observation
 *
 * Boundary:
 * - Read only
 * - UI observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactCommandCenterSurfaceAdapterStatus =
    | "VISIBLE"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactCommandCenterSurfaceAdapterState {


    module:
        "RUNTIME_HEALING_IMPACT_COMMAND_CENTER_SURFACE_ADAPTER";


    status:
        RuntimeHealingImpactCommandCenterSurfaceAdapterStatus;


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