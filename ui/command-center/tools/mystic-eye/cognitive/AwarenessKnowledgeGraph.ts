/**
 * Mystic Eye Awareness Knowledge Graph
 *
 * MXA-EYE-011.A.3
 */

export interface AwarenessKnowledgeGraph {
    source: "MYSTIC_EYE";
    type: "AWARENESS_KNOWLEDGE_GRAPH";
    graph: {
        nodes: Array<string | undefined>;
        relation: string;
    };
    authority: "PERCEPTION_ONLY";
}