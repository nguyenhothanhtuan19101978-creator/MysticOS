export interface DecisionRiskEvaluation {

    decisionId: string;

    riskLevel:
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";

    allowed: boolean;

    evaluatedAt: number;

}