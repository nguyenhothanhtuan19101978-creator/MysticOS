/**
 * MCK-SPACE-002.8
 *
 * Spatial Reasoning Context Adapter
 *
 * Responsibility:
 * Provides runtime access to spatial
 * reasoning context.
 *
 * Governance:
 * - Adapter only
 * - No reasoning execution
 * - No decision making
 */

import type {
    SpatialAgentContextReasoningContract
} from "../SpatialAgentContextReasoningContract";


export class SpatialReasoningContextAdapter {


    private readonly contexts:
        Map<string, SpatialAgentContextReasoningContract>;


    constructor(
        contexts:
            Map<string, SpatialAgentContextReasoningContract>
    ) {

        this.contexts = contexts;
    }


    resolveReasoningContext(
        contextId: string
    ):
    SpatialAgentContextReasoningContract | undefined {

        return this.contexts.get(
            contextId
        );
    }

}
