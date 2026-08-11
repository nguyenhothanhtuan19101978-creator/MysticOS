export interface StrategicAwarenessCouncilDecisionResult {

    decisionId:
        string;

    decisionRecommendation:
        "ACCEPT"
        |
        "DEFER"
        |
        "DECLINE";

    requiresCouncilAuthority:
        boolean;

}
