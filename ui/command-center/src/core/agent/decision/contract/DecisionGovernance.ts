export interface DecisionGovernance {
    governed: boolean;

    policyId?: string;

    requiresApproval: boolean;

    riskLevel:
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";
}