import type { SemanticType } from "../SemanticTypes";

export interface SemanticNode {

    id: string;

    semanticType: SemanticType;

    label: string;

    intent: string;

    confidence: number;

    metadata?: Record<string, unknown>;

}