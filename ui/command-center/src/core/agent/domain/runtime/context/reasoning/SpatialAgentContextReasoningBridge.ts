/**
 * MCK-SPACE-002.8
 *
 * Spatial Agent Context Reasoning Bridge
 *
 * Responsibility:
 * Converts spatial intelligence insight
 * into reasoning input contract.
 *
 * Governance:
 * - Transformation only
 * - No reasoning execution
 * - No decision authority
 */

import type {
    SpatialContextInsight
} from "../intelligence/SpatialContextInsight";

import type {
    SpatialAgentContextReasoningContract
} from "./SpatialAgentContextReasoningContract";


export class SpatialAgentContextReasoningBridge {


    transform(
        insight:
            SpatialContextInsight
    ):
    SpatialAgentContextReasoningContract {

        return {

            contextId:
                insight.contextId,

            spatialEntityId:
                insight.spatialEntityId,

            observation:
                insight.observation,

            confidence:
                insight.confidence,

            evidenceReferences:
                insight.evidenceReferences,

            createdAt:
                insight.createdAt
        };
    }

}
