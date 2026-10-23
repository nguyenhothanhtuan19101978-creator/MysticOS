/**
 * MCK-SPACE-002.7
 *
 * Spatial Context Analyzer
 *
 * Responsibility:
 * Converts spatial context observations
 * into intelligence insights.
 *
 * Governance:
 * - Analysis only
 * - No decisions
 * - No execution
 */

import type {
    SpatialAgentContextContract
} from "../SpatialAgentContextContract";

import type {
    SpatialContextInsight
} from "./SpatialContextInsight";


export class SpatialContextAnalyzer {


    analyze(
        context:
            SpatialAgentContextContract
    ):
    SpatialContextInsight {

        return {

            contextId:
                context.contextId,

            spatialEntityId:
                context.spatialEntityId,

            observation:
                this.createObservation(
                    context
                ),

            confidence:
                0.5,

            evidenceReferences:
                context.evidenceReferences,

            createdAt:
                new Date().toISOString()
        };
    }


    private createObservation(
        context:
            SpatialAgentContextContract
    ):
    string {

        const environment =
            context.perceptionState.environment
            ??
            "unknown";


        return (
            "Spatial context observed in "
            +
            environment
        );
    }

}
