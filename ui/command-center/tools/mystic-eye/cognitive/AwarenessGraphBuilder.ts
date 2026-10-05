/**
 * Mystic Eye Awareness Graph Builder
 *
 * MXA-EYE-011.A.3
 */

import { AwarenessKnowledgeGraph } from "./AwarenessKnowledgeGraph";

interface MeaningInput {
    signal?: string;
    impact?: string;
}

export class AwarenessGraphBuilder {
    build(meaning: MeaningInput) {
        const nodes = [
            meaning.signal,
            meaning.impact,
        ];

        let relation = "ASSOCIATED_WITH";

        if (meaning.signal === "SYSTEM_HEALTH_DEGRADATION") {
            relation = "CAUSE_AWARENESS";
        }

        const result: AwarenessKnowledgeGraph = {
            source: "MYSTIC_EYE",
            type: "AWARENESS_KNOWLEDGE_GRAPH",
            graph: {
                nodes,
                relation,
            },
            authority: "PERCEPTION_ONLY",
        };

        return result;
    }
}