/**
 * MCK-SPACE-002.6
 *
 * Spatial Agent Context Gateway Test
 *
 * Validates:
 * - Context creation
 * - Gateway resolution
 * - Evidence preservation
 */

import {
    SpatialAgentContextFactory
} from "../SpatialAgentContextFactory";

import {
    SpatialRuntimeContextAdapter
} from "../adapters/SpatialRuntimeContextAdapter";


const context =
    SpatialAgentContextFactory.create({

        contextId:
            "context-space-test-001",

        spatialEntityId:
            "spatial-entity-001",

        worldId:
            "living-world",

        perceptionState: {

            position:
                "command-center",

            environment:
                "runtime-space",

            conditions: [
                "active",
                "observed"
            ]
        },

        evidenceReferences: [
            "evidence-space-001"
        ]
    });


const store =
    new Map();

store.set(
    context.spatialEntityId,
    context
);


const gateway =
    new SpatialRuntimeContextAdapter(
        store
    );


const resolved =
    gateway.resolveContext(
        "spatial-entity-001"
    );


if (!resolved) {

    throw new Error(
        "Spatial context resolution failed"
    );
}


if (
    resolved.evidenceReferences[0]
    !==
    "evidence-space-001"
) {

    throw new Error(
        "Evidence reference lost"
    );
}


console.log(
    "SpatialAgentContextGatewayTest PASS"
);
