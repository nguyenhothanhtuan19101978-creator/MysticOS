export interface StrategicAwarenessGovernanceReviewResult {

    reviewId:
        string;

    recommendation:
        "PROCEED"
        |
        "HOLD"
        |
        "REJECT";

    requiresCouncilDecision:
        boolean;

}
