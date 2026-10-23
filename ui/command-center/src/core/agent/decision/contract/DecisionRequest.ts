export interface DecisionRequest {
    decisionId: string;

    intent: string;

    requester: string;

    contextId?: string;

    priority:
        | "LOW"
        | "NORMAL"
        | "HIGH"
        | "CRITICAL";

    timestamp: number;
}