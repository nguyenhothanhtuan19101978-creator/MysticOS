/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Civilization Intelligence Layer State v1.0
 *
 * Purpose:
 * - Represent civilization-level intelligence awareness
 * - Preserve long-term runtime intelligence continuity
 *
 * Boundary:
 * - Read only
 * - Awareness observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactCivilizationIntelligenceLayerStatus =
    | "CIVILIZATION_AWARENESS_FORMING"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactCivilizationIntelligenceLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_CIVILIZATION_INTELLIGENCE_LAYER";


    status:
        RuntimeHealingImpactCivilizationIntelligenceLayerStatus;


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