export interface StrategicAwarenessArbitrationResult {

    decisionStatus:
        "ALLOW" | "REVIEW" | "DENY";

    governanceChecked:
        boolean;

    reason:
        string;

}
