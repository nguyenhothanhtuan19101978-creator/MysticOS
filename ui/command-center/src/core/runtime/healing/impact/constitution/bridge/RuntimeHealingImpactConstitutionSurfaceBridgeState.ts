/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Constitution Surface Bridge State v1.0
 *
 * Purpose:
 * - Represent bridge state between runtime evidence
 *   and Constitution Intelligence surface
 *
 * Boundary:
 * - Read only
 * - Presentation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactConstitutionSurfaceBridgeStatus =
    | "CONNECTED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactConstitutionSurfaceBridgeState {


    module:
        "RUNTIME_HEALING_IMPACT_CONSTITUTION_SURFACE_BRIDGE";


    status:
        RuntimeHealingImpactConstitutionSurfaceBridgeStatus;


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