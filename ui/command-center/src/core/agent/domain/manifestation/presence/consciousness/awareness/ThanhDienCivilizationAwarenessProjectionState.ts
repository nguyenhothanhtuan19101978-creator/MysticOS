/**
 * MCK-CONSCIOUSNESS-127.22
 *
 * ThanhDien Civilization Awareness Projection State
 *
 * Responsibility:
 * Represents projected civilization awareness.
 *
 * Governance:
 *
 * - Projection only
 * - Read model only
 * - No identity mutation
 * - No autonomous action
 */

export interface ThanhDienCivilizationAwarenessProjectionState {


    /**
     * Stable identity reference.
     */
    readonly identityId:string;


    /**
     * Awareness domain.
     */
    readonly awarenessDomain:string;


    /**
     * Collective intelligence level.
     */
    readonly collectiveIntelligenceLevel:number;


    /**
     * Awareness signals.
     */
    readonly awarenessSignals:
        readonly string[];


    /**
     * Source intelligence nodes.
     */
    readonly sourceNodes:
        readonly string[];


    /**
     * Evidence references.
     */
    readonly evidenceReferences:
        readonly string[];


    /**
     * Projection timestamp.
     */
    readonly createdAt:string;

}