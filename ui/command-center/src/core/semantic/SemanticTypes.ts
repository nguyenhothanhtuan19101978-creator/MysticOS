export type SemanticType =
    | "application"
    | "action"
    | "control"
    | "document"
    | "workspace"
    | "terminal"
    | "editor"
    | "unknown";

export interface SemanticResult {

    type: SemanticType;

    intent: string;

    confidence: number;

}