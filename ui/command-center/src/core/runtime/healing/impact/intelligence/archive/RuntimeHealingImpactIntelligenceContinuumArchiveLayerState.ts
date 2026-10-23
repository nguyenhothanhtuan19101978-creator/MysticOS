/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Intelligence Continuum Archive Layer State v1.0
 *
 * Purpose:
 * - Represent intelligence continuity archive awareness
 * - Preserve long-term continuity observation
 *
 * Boundary:
 * - Read only
 * - Archive observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactIntelligenceContinuumArchiveLayerStatus =
    | "ARCHIVE_FORMING"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactIntelligenceContinuumArchiveLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_INTELLIGENCE_CONTINUUM_ARCHIVE_LAYER";


    status:
        RuntimeHealingImpactIntelligenceContinuumArchiveLayerStatus;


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