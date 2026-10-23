/**
 * MCK-SPACE-002.6
 *
 * Spatial Runtime Context Adapter
 *
 * Responsibility:
 * Provides runtime implementation of
 * SpatialAgentContextGateway.
 *
 * Governance:
 * - Adapter only
 * - No reasoning
 * - No decision making
 * - No mutation of spatial state
 */

import type {
    SpatialAgentContextContract
} from "../SpatialAgentContextContract";

import type {
    SpatialAgentContextGateway
} from "../SpatialAgentContextGateway";


export class SpatialRuntimeContextAdapter
implements SpatialAgentContextGateway {

    private readonly contexts:
        Map<string, SpatialAgentContextContract>;


    constructor(
        contexts:
            Map<string, SpatialAgentContextContract>
    ) {

        this.contexts = contexts;
    }


    resolveContext(
        spatialEntityId: string
    ):
    SpatialAgentContextContract | undefined {

        return this.contexts.get(
            spatialEntityId
        );
    }

}