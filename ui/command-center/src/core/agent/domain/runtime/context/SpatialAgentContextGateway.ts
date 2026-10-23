/**
 * MCK-SPACE-002.6
 *
 * Spatial Agent Context Gateway
 *
 * Responsibility:
 * Defines the access boundary between
 * Spatial Context World and Agent Runtime.
 *
 * Governance:
 * - Interface only
 * - No context generation
 * - No reasoning
 * - No execution control
 */

import type {
    SpatialAgentContextContract
} from "./SpatialAgentContextContract";


export interface SpatialAgentContextGateway {

    /**
     * Resolve spatial context
     * for an agent runtime request.
     */
    resolveContext(
        spatialEntityId: string
    ): SpatialAgentContextContract | undefined;

}
