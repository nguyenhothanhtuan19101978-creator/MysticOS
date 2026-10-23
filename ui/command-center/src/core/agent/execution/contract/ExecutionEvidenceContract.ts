export interface ExecutionEvidenceContract {

    executionId: string;

    taskId: string;

    status:
        "STARTED" |
        "RUNNING" |
        "COMPLETED" |
        "FAILED";

    confidence: number;

    executionTrace: string[];

    timestamp: number;
}