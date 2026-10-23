/**
 * MCK-SPACE-002.6
 *
 * Spatial Agent Context Contract
 *
 * Purpose:
 * Defines the immutable context boundary between
 * Spatial Intelligence World and Agent Runtime.
 *
 * Governance:
 * - Contract only
 * - No runtime decision logic
 * - No spatial mutation
 * - No agent execution control
 */

export interface SpatialAgentContextContract {
    /**
     * Unique context instance identifier.
     */
    readonly contextId: string;

    /**
     * Source spatial entity identifier.
     */
    readonly spatialEntityId: string;

    /**
     * Spatial world ownership boundary.
     */
    readonly worldId: string;

    /**
     * Current perceived spatial state.
     *
     * This is observation data only.
     * Agent reasoning layer decides interpretation.
     */
    readonly perceptionState: {
        readonly position?: string;

        readonly environment?: string;

        readonly conditions?: readonly string[];
    };

    /**
     * Evidence references supporting this context.
     */
    readonly evidenceReferences: readonly string[];

    /**
     * Creation timestamp.
     */
    readonly createdAt: string;
}