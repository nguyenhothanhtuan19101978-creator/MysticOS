/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Founder Perception Surface State v1.0
 *
 * Purpose:
 * - Represent founder perception observation state
 * - Connect council awareness with founder awareness layer
 *
 * Boundary:
 * - Read only
 * - Perception only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactFounderPerceptionSurfaceStatus =
    | "OBSERVED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactFounderPerceptionSurfaceState {


    module:
        "RUNTIME_HEALING_IMPACT_FOUNDER_PERCEPTION_SURFACE";


    status:
        RuntimeHealingImpactFounderPerceptionSurfaceStatus;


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