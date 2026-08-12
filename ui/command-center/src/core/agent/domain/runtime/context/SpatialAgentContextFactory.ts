/**
 * MCK-SPACE-002.6
 *
 * Spatial Agent Context Factory
 */

import type {
    SpatialAgentContextContract
} from "./SpatialAgentContextContract";


export class SpatialAgentContextFactory {

    static create(input: {
        contextId: string;
        spatialEntityId: string;
        worldId: string;

        perceptionState?: {
            position?: string;
            environment?: string;
            conditions?: readonly string[];
        };

        evidenceReferences?: readonly string[];

    }): SpatialAgentContextContract {

        return {
            contextId: input.contextId,

            spatialEntityId:
                input.spatialEntityId,

            worldId:
                input.worldId,

            perceptionState:
                input.perceptionState ?? {},

            evidenceReferences:
                input.evidenceReferences ?? [],

            createdAt:
                new Date().toISOString()
        };
    }
}
