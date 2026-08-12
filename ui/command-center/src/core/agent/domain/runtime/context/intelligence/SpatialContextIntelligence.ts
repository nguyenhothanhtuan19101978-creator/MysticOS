/**
 * MCK-SPACE-002.7
 *
 * Spatial Context Intelligence
 *
 * Responsibility:
 * Provides intelligence access
 * for spatial context awareness.
 *
 * Governance:
 * - Intelligence boundary only
 * - No decisions
 * - No execution
 */

import type {
    SpatialAgentContextContract
} from "../SpatialAgentContextContract";

import type {
    SpatialContextInsight
} from "./SpatialContextInsight";

import {
    SpatialContextAnalyzer
} from "./SpatialContextAnalyzer";


export class SpatialContextIntelligence {


    private readonly analyzer:
        SpatialContextAnalyzer;


    constructor() {

        this.analyzer =
            new SpatialContextAnalyzer();
    }


    analyze(
        context:
            SpatialAgentContextContract
    ):
    SpatialContextInsight {

        return this.analyzer.analyze(
            context
        );
    }

}
