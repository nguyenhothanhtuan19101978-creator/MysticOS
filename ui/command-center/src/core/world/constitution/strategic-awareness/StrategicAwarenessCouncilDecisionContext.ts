export interface StrategicAwarenessCouncilDecisionContext {

    reviewId:
        string;

    recommendation:
        "PROCEED"
        |
        "HOLD"
        |
        "REJECT";

    evidence:
        string[];

    confidence:
        number;

}
