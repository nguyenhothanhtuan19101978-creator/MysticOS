/**
 * MCK-SPACE-002.7
 *
 * Spatial Context Intelligence Test
 *
 * Validates:
 * - Context intelligence generation
 * - Insight creation
 * - Evidence preservation
 */

import {
    SpatialContextIntelligence
} from "../SpatialContextIntelligence";


import type {
    SpatialAgentContextContract
} from "../../SpatialAgentContextContract";


const context:
    SpatialAgentContextContract = {

    contextId:
        "context-intelligence-test-001",

    spatialEntityId:
        "spatial-agent-001",

    worldId:
        "living-world",

    perceptionState: {

        position:
            "command-center",

        environment:
            "runtime-space",

        conditions: [
            "active"
        ]
    },

    evidenceReferences: [
        "evidence-spatial-001"
    ],

    createdAt:
        new Date().toISOString()
};


const intelligence =
    new SpatialContextIntelligence();


const insight =
    intelligence.analyze(
        context
    );


if (
    insight.contextId
    !==
    context.contextId
) {

    throw new Error(
        "Context identity lost"
    );
}


if (
    insight.evidenceReferences[0]
    !==
    "evidence-spatial-001"
) {

    throw new Error(
        "Evidence reference lost"
    );
}


if (
    insight.confidence < 0
    ||
    insight.confidence > 1
) {

    throw new Error(
        "Invalid confidence score"
    );
}


console.log(
    "SpatialContextIntelligenceTest PASS"
);
