/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceStage
 *
 * Defines a single executable stage within an
 * Intelligence Pipeline.
 *
 * MCK-002
 */

import type {
    IntelligenceContext
} from "./IntelligenceContext";

import type {
    StageResult
} from "./StageResult";

export interface IntelligenceStage<
    TEvidence = unknown,
    TState = unknown
> {

    /**
     * Unique stage identifier.
     */
    readonly id: string;

    /**
     * Human readable stage name.
     */
    readonly name: string;

    /**
     * Executes the stage.
     */
    execute(
        context: IntelligenceContext<
            TEvidence,
            TState
        >
    ): StageResult | Promise<StageResult>;

}