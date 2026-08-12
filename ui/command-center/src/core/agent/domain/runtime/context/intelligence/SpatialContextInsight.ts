/**
 * MCK-SPACE-002.7
 *
 * Spatial Context Insight Contract
 *
 * Responsibility:
 * Represents intelligence output generated
 * from spatial context analysis.
 *
 * Governance:
 * - Observation only
 * - No decision authority
 * - No execution capability
 * - Evidence traceable
 */


export interface SpatialContextInsight {

    /**
     * Source spatial context identifier.
     */
    readonly contextId: string;


    /**
     * Spatial entity being analyzed.
     */
    readonly spatialEntityId: string;


    /**
     * Generated observation summary.
     */
    readonly observation: string;


    /**
     * Confidence score of the insight.
     *
     * Range:
     * 0.0 - 1.0
     */
    readonly confidence: number;


    /**
     * Supporting evidence references.
     */
    readonly evidenceReferences:
        readonly string[];


    /**
     * Insight creation timestamp.
     */
    readonly createdAt: string;
}
