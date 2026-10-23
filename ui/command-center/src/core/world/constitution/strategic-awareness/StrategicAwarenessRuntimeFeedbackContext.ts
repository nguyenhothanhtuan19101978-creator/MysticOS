export interface StrategicAwarenessRuntimeFeedbackContext {

    executionId:
        string;

    executionStatus:
        "EXECUTED" | "REJECTED";

    evidence:
        string[];

}
