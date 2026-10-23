export interface StrategicAwarenessExecutionContext {

    decisionId:
        string;

    authorizationStatus:
        "AUTHORIZED" | "BLOCKED";

    executionTarget:
        string;

}
