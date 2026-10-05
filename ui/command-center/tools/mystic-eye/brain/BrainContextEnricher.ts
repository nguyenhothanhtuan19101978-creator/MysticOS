/**
 * Brain Context Enricher
 *
 * MXA-EYE-006.A.2
 */

import { BrainContext } from "./BrainContext";

type PerceptionInput = Record<string, unknown>;

export class BrainContextEnricher {
    enrich(perception: PerceptionInput) {
        const context: BrainContext = {
            source: "MYSTIC_EYE",
            target: "MYSTIC_BRAIN",
            type: "ENRICHED_CONTEXT",
            context: {
                observation: perception,
                confidence: 0.9,
                receivedAt: new Date().toISOString(),
            },
            authority: "REASONING_ONLY",
        };

        return context;
    }
}