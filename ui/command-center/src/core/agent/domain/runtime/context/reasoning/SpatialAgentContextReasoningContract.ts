/**
 * MCK-SPACE-002.8
 *
 * Spatial Agent Context Reasoning Contract
 *
 * Responsibility:
 * Defines reasoning input generated
 * from spatial context intelligence.
 *
 * Governance:
 * - Reasoning input only
 * - No decision authority
 * - No execution capability
 * - Evidence preserved
 */


export interface SpatialAgentContextReasoningContract {


    /**
     * Original spatial context identity.
     */
    readonly contextId: string;


    /**
     * Spatial entity reference.
     */
    readonly spatialEntityId: string;


    /**
     * Reasoning observation.
     */
    readonly observation: string;


    /**
     * Intelligence confidence.
     */
    readonly confidence: number;


    /**
     * Evidence chain references.
     */
    readonly evidenceReferences:
        readonly string[];


    /**
     * Reasoning preparation timestamp.
     */
    readonly createdAt: string;

}
