export interface DecisionResult {
    decisionId: string;

    outcome:
        | "APPROVE"
        | "REJECT"
        | "DEFER"
        | "ESCALATE";

    confidence: number;

    rationale: string;
}