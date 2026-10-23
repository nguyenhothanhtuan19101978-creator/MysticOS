/**
 * MCK-SPACE-002.8
 *
 * Spatial Agent Context Reasoning Bridge Test
 *
 * Validates:
 * - Insight transformation
 * - Reasoning context preservation
 * - Runtime adapter resolution
 */

import {
    SpatialAgentContextReasoningBridge
} from "../SpatialAgentContextReasoningBridge";

import {
    SpatialReasoningContextAdapter
} from "../adapters/SpatialReasoningContextAdapter";


import type {
    SpatialContextInsight
} from "../../intelligence/SpatialContextInsight";


const insight:
    SpatialContextInsight = {

    contextId:
        "reasoning-context-001",

    spatialEntityId:
        "spatial-agent-001",

    observation:
        "Agent context available",

    confidence:
        0.8,

    evidenceReferences: [
        "evidence-reasoning-001"
    ],

    createdAt:
        new Date().toISOString()
};


const bridge =
    new SpatialAgentContextReasoningBridge();


const reasoningContext =
    bridge.transform(
        insight
    );


const store =
    new Map();

store.set(
    reasoningContext.contextId,
    reasoningContext
);


const adapter =
    new SpatialReasoningContextAdapter(
        store
    );


const resolved =
    adapter.resolveReasoningContext(
        "reasoning-context-001"
    );


if (!resolved) {

    throw new Error(
        "Reasoning context resolution failed"
    );
}


if (
    resolved.evidenceReferences[0]
    !==
    "evidence-reasoning-001"
) {

    throw new Error(
        "Evidence chain lost"
    );
}


console.log(
    "SpatialAgentContextReasoningBridgeTest PASS"
);
