export interface StrategicAwarenessEvolutionAuthorizationContext {

    reviewId:
        string;

    reviewStatus:
        "VALID" | "REJECTED";

    governanceEvidence:
        string[];

}
