export interface StrategicAwarenessGovernanceReviewContext {

    proposalId:
        string;

    evidence:
        string[];

    confidence:
        number;

    riskLevel:
        "LOW" | "MEDIUM" | "HIGH";

}
