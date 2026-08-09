import type { VisionObject }
from "../vision/pipeline/VisionObject";

import type { SemanticGraph }
from "./model/SemanticGraph";

import { ruleRegistry }
from "./rules/RuleRegistry";

export class SemanticEngine {

    build(
        objects: VisionObject[]
    ): SemanticGraph {

        return {

            timestamp: Date.now(),

            nodes: objects.map(o => {

                const rule =
                    ruleRegistry.resolve(o);

                if (!rule) {

                    return {

                        id: o.id,

                        semanticType: "unknown",

                        label: o.label,

                        intent: "unknown",

                        confidence: 0,

                    };

                }

                const result =
                    rule.resolve(o);

                return {

                    id: o.id,

                    semanticType: result.type,

                    label: o.label,

                    intent: result.intent,

                    confidence: result.confidence,

                };

            }),

        };

    }

}

export const semanticEngine =
    new SemanticEngine();