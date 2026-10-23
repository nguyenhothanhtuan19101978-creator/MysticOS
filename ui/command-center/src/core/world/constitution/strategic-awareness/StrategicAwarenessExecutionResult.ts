export interface StrategicAwarenessExecutionResult {

    executionId:
        string;

    status:
        "EXECUTED" | "REJECTED";

    evidenceCreated:
        boolean;

}
