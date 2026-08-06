export interface DecisionContext {
    contextId: string;

    facts: Record<string, unknown>;

    constraints: string[];

    availableEvidence: string[];
}